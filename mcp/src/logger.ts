/**
 * Todo el logging va a stderr: en transporte stdio, stdout esta reservado
 * para el protocolo JSON-RPC y cualquier escritura ahi rompe el canal.
 */
const write = (level: string, message: string, meta?: unknown) => {
    const suffix = meta === undefined ? '' : ` ${JSON.stringify(meta)}`;
    process.stderr.write(`[${new Date().toISOString()}] [${level}] [consus-automation-mcp] ${message}${suffix}\n`);
};

export const logger = {
    info: (message: string, meta?: unknown) => write('INFO', message, meta),
    warn: (message: string, meta?: unknown) => write('WARN', message, meta),
    error: (message: string, meta?: unknown) => write('ERROR', message, meta),
};
