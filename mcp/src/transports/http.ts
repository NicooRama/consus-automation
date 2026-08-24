import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { createMcpServer, automationsService } from '../server.js';

const METHOD_NOT_ALLOWED = {
    jsonrpc: '2.0' as const,
    error: { code: -32000, message: 'Method not allowed.' },
    id: null,
};

export const startHttpTransport = async (): Promise<void> => {
    const app = express();

    app.use(express.json({ limit: '4mb' }));
    app.use(
        cors({
            origin: '*',
            exposedHeaders: ['Mcp-Session-Id', 'Mcp-Protocol-Version'],
            allowedHeaders: ['Content-Type', 'Accept', 'Mcp-Session-Id', 'Mcp-Protocol-Version', 'Authorization'],
        }),
    );

    app.get('/health', async (_req: Request, res: Response) => {
        const api = await automationsService.health();
        res.status(api.ok ? 200 : 503).json({
            status: api.ok ? 'UP' : 'DEGRADED',
            writesEnabled: config.enableWrites,
            api: {
                url: config.api.url,
                status: api.ok ? 'UP' : 'DOWN',
                // Un 401 por key faltante se ve igual que un backend caido desde
                // afuera; decirlo aca ahorra el diagnostico.
                apiKey: config.api.apiKey ? 'set' : 'missing',
                ...(api.error ? { error: api.error } : {}),
            },
        });
    });

    /**
     * Modo stateless: un McpServer + transport efimero por request. Ninguna
     * tool mantiene estado entre llamadas, asi que no hay sesion que preservar
     * y el server puede escalar horizontalmente sin session affinity.
     */
    app.post(config.path, async (req: Request, res: Response) => {
        const server = createMcpServer();
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
            enableJsonResponse: true,
        });

        res.on('close', () => {
            void transport.close();
            void server.close();
        });

        try {
            await server.connect(transport);
            await transport.handleRequest(req, res, req.body);
        } catch (error) {
            logger.error('error handling MCP request', { error: String(error) });
            if (!res.headersSent) {
                res.status(500).json({
                    jsonrpc: '2.0',
                    error: { code: -32603, message: 'Internal server error' },
                    id: null,
                });
            }
        }
    });

    // Sin sesiones no hay stream server->client ni sesion que terminar.
    app.get(config.path, (_req: Request, res: Response) => res.status(405).json(METHOD_NOT_ALLOWED));
    app.delete(config.path, (_req: Request, res: Response) => res.status(405).json(METHOD_NOT_ALLOWED));

    await new Promise<void>((resolve) => {
        app.listen(config.port, () => {
            logger.info('MCP server listening', {
                transport: 'http',
                url: `http://localhost:${config.port}${config.path}`,
                api: config.api.url,
            });
            resolve();
        });
    });
};
