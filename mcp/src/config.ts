import { config as loadEnv } from 'dotenv';

// quiet: dotenv v17 imprime un banner en stdout y en transporte stdio eso
// corrompe el stream JSON-RPC.
loadEnv({ quiet: true });

export type McpTransport = 'http' | 'stdio';

const toNumber = (value: string | undefined, fallback: number): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const config = {
    transport: (process.env.MCP_TRANSPORT === 'stdio' ? 'stdio' : 'http') as McpTransport,
    port: toNumber(process.env.MCP_PORT, 8081),
    path: process.env.MCP_PATH || '/mcp',
    /**
     * Las tools de ejecucion (facturar en ARCA, pedir plata en VELC, cambiar
     * DNS) disparan acciones reales e irreversibles, y este servidor no tiene
     * auth propia. Por eso vienen apagadas: hay que prenderlas explicitamente.
     */
    enableWrites: process.env.MCP_ENABLE_WRITES === 'true',
    api: {
        // Base url del backend, incluyendo el base path (sin /api)
        url: (process.env.CONSUS_AUTOMATION_API_URL || 'http://localhost:8080/consus-automation').replace(/\/+$/, ''),
        // Obligatoria: todos los endpoints de la API estan autenticados.
        apiKey: process.env.CONSUS_AUTOMATION_API_KEY,
        // Las automatizaciones corren Playwright contra sitios externos y
        // tardan bastante mas que una query normal.
        timeout: toNumber(process.env.CONSUS_AUTOMATION_API_TIMEOUT, 120000),
    },
    // TTL del cache in-memory de los listados de configuracion
    cacheTtl: toNumber(process.env.MCP_CACHE_TTL, 300),
};
