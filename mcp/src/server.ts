import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { config } from './config.js';
import { logger } from './logger.js';
import { AutomationsService } from './automations/automations.service.js';
import { ApiClient } from './api.client.js';
import { registerAutomationsTools } from './automations/automations.tools.js';
import { registerAutomationQueryTools, registerAutomationRunTools } from './automations/automations.run.tools.js';

/**
 * El service (y su cache in-memory) se comparte entre todas las instancias de
 * McpServer: en modo HTTP stateless creamos un server por request, y no
 * queremos perder el cache de los listados en cada llamada.
 */
const service = new AutomationsService(new ApiClient());

const INSTRUCTIONS = [
    'Acceso a consus-automation: las automatizaciones configuradas del usuario, su historial de ejecuciones, sus credenciales (solo nombres) y la ejecucion de las automatizaciones de ARCA (facturacion), VELC (pedidos de cambio) y Hostinger (DNS).',
    'Todo lo que se ve pertenece a UN solo usuario: el dueño de la API key con la que corre este server.',
    'Las tools que empiezan con run_ disparan acciones reales e irreversibles sobre sistemas externos. Confirma los datos con el usuario antes de usarlas, y usa submit=false para simular primero cuando la tool lo soporte.',
    'Las automatizaciones manejan un browser real: tardan decenas de segundos. No reintentes por lentitud.',
].join(' ');

export const createMcpServer = (): McpServer => {
    const server = new McpServer(
        { name: 'consus-automation-mcp', version: '1.0.0' },
        { instructions: INSTRUCTIONS },
    );

    registerAutomationsTools(server, service);
    registerAutomationQueryTools(server, service);

    if (config.enableWrites) {
        registerAutomationRunTools(server, service);
    }

    return server;
};

export const automationsService = service;

export const logStartupConfig = (): void => {
    logger.info('configuracion', {
        transport: config.transport,
        writes: config.enableWrites,
        ...(config.api.apiKey ? {} : { warning: 'CONSUS_AUTOMATION_API_KEY vacia: la API va a responder 401' }),
    });
};
