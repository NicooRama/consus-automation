import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { logger } from '../logger.js';
import { AutomationsService } from './automations.service.js';

/**
 * Las tools devuelven el payload como JSON en content[0].text.
 * NO usar `structuredContent` sin declarar `outputSchema`: el SDK lo rechaza.
 */
export const jsonResult = (payload: unknown) => ({
    content: [{ type: 'text' as const, text: JSON.stringify(payload) }],
});

export const automationEnum = z.enum(['velc', 'arca', 'hostinger']);

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

export const registerAutomationsTools = (server: McpServer, service: AutomationsService): void => {
    server.registerTool(
        'list_automations',
        {
            title: 'Automatizaciones configuradas',
            description: [
                'Lista las automatizaciones que el usuario tiene CONFIGURADAS, con sus params guardados y la credencial asociada.',
                'Usalo para responder "que automatizaciones tengo", "que tengo configurado en arca", o ANTES de ejecutar una automatizacion, para saber que params ya estan guardados y no volver a pedirselos al usuario.',
                'NO lo uses para el historial de ejecuciones: para eso esta list_automation_runs.',
                'NO lo uses para saber que campos acepta una automatizacion: para eso esta get_automation_form.',
                'Ejemplos VALIDOS: "que automatizaciones tengo", "tengo configurado el DNS de hostinger?", "que dominio tengo guardado".',
                'Ejemplos INVALIDOS (usar list_automation_runs): "cuando corri la ultima automatizacion", "fallo algo hoy".',
                'Los params pueden traer campos password guardados encriptados: son ilegibles a proposito, no intentes descifrarlos ni reportarlos como valor.',
                'Si no hay coincidencias devuelve lista vacia: NO reintentar con variantes del nombre.',
            ].join('\n'),
            inputSchema: {
                automation: automationEnum.optional().describe('Filtra por automatizacion. Si se omite, devuelve todas.'),
            },
            annotations: READ_ONLY,
        },
        async ({ automation }) => {
            logger.info('[tool:list_automations]', { automation });
            const automations = await service.listAutomations();
            const result = automation ? automations.filter((a) => a.automation === automation) : automations;
            logger.info('[tool:list_automations] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'list_automation_runs',
        {
            title: 'Historial de ejecuciones',
            description: [
                'DEFAULT para todo lo que sea historial: que corrio, cuando, si salio bien o mal y por que.',
                'Los runs vienen ordenados del mas reciente al mas viejo.',
                'Usalo SIEMPRE que la pregunta sea sobre el pasado ("corrio", "fallo", "ultima vez", "cuantas veces", "que error").',
                'NO lo uses para saber que hay configurado hoy: para eso esta list_automations.',
                'Ejemplos VALIDOS: "fallo alguna automatizacion?", "cuando actualice el DNS por ultima vez", "que error dio arca".',
                'Ejemplos INVALIDOS (usar list_automations): "que automatizaciones tengo configuradas".',
                'Si no hay coincidencias devuelve lista vacia: NO reintentar con otros filtros al azar.',
            ].join('\n'),
            inputSchema: {
                automation: automationEnum.optional().describe('Filtra por automatizacion.'),
                type: z
                    .string()
                    .optional()
                    .describe('Filtra por tipo: add_billing, query_billing, money_request, update_dns_record.'),
                status: z.enum(['success', 'error']).optional().describe('Filtra por resultado.'),
                limit: z
                    .number()
                    .int()
                    .min(1)
                    .max(200)
                    .default(20)
                    .describe('Cuantos runs devolver, empezando por el mas reciente. Default: 20.'),
            },
            annotations: READ_ONLY,
        },
        async ({ automation, type, status, limit }) => {
            logger.info('[tool:list_automation_runs]', { automation, type, status, limit });
            const runs = await service.listRuns();
            const result = runs
                .filter((run) => !automation || run.automation === automation)
                .filter((run) => !type || run.type === type)
                .filter((run) => !status || run.status === status)
                .slice(0, limit);
            logger.info('[tool:list_automation_runs] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'list_automation_credentials',
        {
            title: 'Credenciales disponibles',
            description: [
                'Lista las credenciales guardadas (id, nombre, automatizacion y tipo). NUNCA devuelve los secretos en si.',
                'Usalo cuando el usuario tiene mas de una credencial para la misma automatizacion y hay que elegir cual usar: el `_id` que devuelve es el `credentialId` que reciben las tools de ejecucion.',
                'Si una automatizacion tiene una sola credencial NO hace falta llamar a esta tool: omitiendo credentialId el server elige la unica que hay.',
                'Ejemplos VALIDOS: "con que cuenta de arca puedo facturar", "que credenciales tengo cargadas".',
                'Ejemplos INVALIDOS: "cual es mi password de arca" — los secretos no se exponen por aca, no insistas ni pruebes con otras tools.',
                'Si no hay coincidencias devuelve lista vacia.',
            ].join('\n'),
            inputSchema: {
                automation: automationEnum.optional().describe('Filtra por automatizacion.'),
            },
            annotations: READ_ONLY,
        },
        async ({ automation }) => {
            logger.info('[tool:list_automation_credentials]', { automation });
            const credentials = await service.listCredentials();
            const result = automation ? credentials.filter((c) => c.automation === automation) : credentials;
            logger.info('[tool:list_automation_credentials] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'get_automation_form',
        {
            title: 'Campos de una automatizacion',
            description: [
                'Devuelve la definicion de campos (clave, label, tipo, si es obligatorio, opciones validas) de una automatizacion.',
                'Usalo ANTES de ejecutar una automatizacion cuando no sepas que datos pedirle al usuario, o cuando una ejecucion falle por un campo faltante o invalido.',
                'category "params" son los datos de la corrida; category "credentials" son los campos de la credencial (nunca sus valores).',
                'Ojo: los campos con inputType "password" son secretos; pedilos al usuario solo si hace falta y no los repitas en tu respuesta.',
                'Ejemplos VALIDOS: "que datos necesito para facturar en arca", "que campos tiene el pedido de velc".',
                'Ejemplos INVALIDOS (usar list_automations): "que dominio tengo configurado".',
                'Requiere que la API key del MCP pertenezca a un usuario con rol admin; si no, la API responde 403.',
                'Si no hay definicion cargada devuelve null: NO reintentar con variantes del type.',
            ].join('\n'),
            inputSchema: {
                automation: automationEnum.describe('Automatizacion: velc, arca u hostinger.'),
                type: z
                    .string()
                    .describe(
                        'Para category "params": add_billing, query_billing, money_request o update_dns_record. Para category "credentials": billing, money_request o dns.',
                    ),
                category: z
                    .enum(['params', 'credentials'])
                    .default('params')
                    .describe('"params" (datos de la corrida) o "credentials" (campos de la credencial). Default: params.'),
            },
            annotations: READ_ONLY,
        },
        async ({ automation, type, category }) => {
            logger.info('[tool:get_automation_form]', { automation, type, category });
            const result = await service.findFormBuilder(automation, type, category);
            logger.info('[tool:get_automation_form] done', { found: Boolean(result) });
            return jsonResult(result ?? null);
        },
    );
};
