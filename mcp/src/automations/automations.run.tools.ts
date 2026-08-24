import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { logger } from '../logger.js';
import { AutomationsService } from './automations.service.js';
import { jsonResult } from './automations.tools.js';

/**
 * Estas tools disparan acciones REALES contra sistemas externos (ARCA, VELC,
 * Hostinger) manejando un browser con Playwright. No son reversibles desde acá:
 * una factura emitida se anula en ARCA, no borrando un documento.
 *
 * Las que emiten algo exponen un `submit` que por defecto es false: la
 * automatizacion navega, loguea y completa el formulario pero NO confirma. Es
 * el modo de prueba, y es el default a proposito.
 */

const MUTATING = {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
} as const;

const credentialIdSchema = z
    .string()
    .optional()
    .describe(
        'Id de la credencial a usar (el `_id` de list_automation_credentials). Omitilo si el usuario tiene una sola credencial para esta automatizacion: el server la resuelve solo.',
    );

const submitSchema = z
    .boolean()
    .default(false)
    .describe(
        'false (default) = simulacro: completa el formulario pero NO confirma la operacion. true = ejecuta de verdad. Ponelo en true SOLO si el usuario pidio explicitamente confirmar/ejecutar.',
    );

/**
 * Consulta que dispara una automatizacion pero no muta nada afuera. Se registra
 * siempre, incluso con las tools de ejecucion apagadas.
 */
export const registerAutomationQueryTools = (server: McpServer, service: AutomationsService): void => {
    server.registerTool(
        'query_arca_billing',
        {
            title: 'Consultar facturacion ARCA',
            description: [
                'Consulta el total facturado del año en ARCA. Es de solo consulta: no emite nada.',
                'Loguea en ARCA con un browser real, asi que tarda decenas de segundos. Llamala una sola vez y esperá el resultado; no reintentes por lentitud.',
                'Usalo para "cuanto facture", "cuanto llevo facturado este año", "estoy cerca del tope".',
                'NO lo uses para emitir una factura: para eso esta run_arca_billing.',
                'NO lo uses para ver facturas pasadas emitidas por este sistema: para eso esta list_automation_runs.',
                'Si falla con "Arca credentials not found", el usuario no tiene credencial de arca cargada: avisale, no reintentes.',
            ].join('\n'),
            inputSchema: {
                credentialId: credentialIdSchema,
            },
            // Contra ARCA no muta nada, pero deja un run en el historial y abre
            // un browser: no es una lectura gratis ni repetible sin costo.
            annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
        },
        async ({ credentialId }) => {
            logger.info('[tool:query_arca_billing]', { credentialId });
            const result = await service.queryArcaBilling(credentialId);
            logger.info('[tool:query_arca_billing] done', { amount: result?.amount });
            return jsonResult(result);
        },
    );
};

/** Tools que ejecutan acciones reales. Solo se registran con MCP_ENABLE_WRITES=true. */
export const registerAutomationRunTools = (server: McpServer, service: AutomationsService): void => {
    server.registerTool(
        'run_arca_billing',
        {
            title: 'Emitir factura en ARCA',
            description: [
                'Emite una factura en ARCA por el monto indicado. ACCION REAL E IRREVERSIBLE cuando submit=true: una vez emitida, la factura solo se anula desde ARCA.',
                'Con submit=false (default) completa todo el formulario pero NO confirma: usalo para verificar antes de emitir.',
                'Pedile SIEMPRE confirmacion explicita al usuario del monto antes de llamar con submit=true. Si el usuario no dijo un monto, preguntaselo: NO lo inventes ni lo deduzcas del historial.',
                'Los params guardados del usuario (list_automations, type add_billing) se mergean del lado del server; lo que mandes aca los pisa.',
                'NO lo uses para consultar cuanto se facturo: para eso esta query_arca_billing.',
                'Ejemplos VALIDOS: "facturá 150000 en arca", "emiti una factura de 80000 y confirmala".',
                'Ejemplos INVALIDOS (usar query_arca_billing): "cuanto facture este año".',
            ].join('\n'),
            inputSchema: {
                amount: z.number().positive().describe('Monto a facturar. Obligatorio, siempre confirmado por el usuario.'),
                submit: submitSchema,
                credentialId: credentialIdSchema,
            },
            annotations: MUTATING,
        },
        async ({ amount, submit, credentialId }) => {
            logger.info('[tool:run_arca_billing]', { amount, submit, credentialId });
            const result = await service.runArcaBilling({ amount, submit, credentialId });
            logger.info('[tool:run_arca_billing] done', { success: result?.success });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'run_velc_money_request',
        {
            title: 'Pedido de cambio en VELC',
            description: [
                'Crea un pedido de cambio de dinero en VELC. ACCION REAL cuando submit=true: queda un pedido a nombre del usuario y devuelve una confirmationUrl.',
                'Con submit=false (default) completa el formulario pero NO lo envia.',
                'Todos los datos personales (name, mail, phone) son obligatorios: si no los tenes, mira los params guardados con list_automations (type money_request) antes de preguntarle al usuario.',
                'phone debe tener EXACTAMENTE 10 digitos, sin 0 ni 15 ni codigo de pais. time es hora del dia en formato HH:mm 24hs.',
                'Pedile confirmacion explicita del monto y del tipo antes de llamar con submit=true.',
                'Ejemplos VALIDOS: "pedi 500 usdt en velc", "arma un pedido de 300 dolares cash y confirmalo".',
                'Si falla por un campo invalido, mira get_automation_form (velc / money_request) en vez de adivinar el formato.',
            ].join('\n'),
            inputSchema: {
                receiveAmount: z.number().positive().describe('Monto que el usuario quiere recibir.'),
                receiveType: z
                    .enum([
                        'payo_usd',
                        'usdt',
                        'wise',
                        'international_transfer',
                        'cash_usd',
                        'cash_eur',
                        'cash_ars',
                        'cash_reals',
                        'transfer_ars',
                    ])
                    .describe('Como quiere recibir el dinero.'),
                name: z.string().min(1).describe('Nombre de quien hace el pedido.'),
                mail: z.string().min(1).describe('Mail de contacto.'),
                phone: z.string().length(10).describe('Telefono de EXACTAMENTE 10 digitos, sin 0, sin 15 y sin codigo de pais.'),
                time: z
                    .string()
                    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
                    .describe('Horario preferido de contacto, formato HH:mm en 24hs (ej "14:30").'),
                submit: submitSchema,
            },
            annotations: MUTATING,
        },
        async (params) => {
            logger.info('[tool:run_velc_money_request]', {
                receiveAmount: params.receiveAmount,
                receiveType: params.receiveType,
                submit: params.submit,
            });
            const result = await service.runVelcRequest(params);
            logger.info('[tool:run_velc_money_request] done', { success: result?.success });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'run_hostinger_dns_update',
        {
            title: 'Actualizar registro DNS en Hostinger',
            description: [
                'Apunta un registro DNS de Hostinger a una IP. ACCION REAL: cambia DNS en produccion y puede dejar un dominio apuntando a ningun lado si la IP es incorrecta.',
                'Esta tool NO tiene modo simulacro: si la llamas, el cambio se manda.',
                'Si omitis `ip`, detecta la IP publica actual de la maquina donde corre el server y usa esa. Es el caso normal (DNS dinamico); pasá `ip` solo si el usuario dio una explicita.',
                'Si el registro ya apunta a esa IP no manda nada y devuelve updated:false. Usá force=true solo si el usuario pide reenviar igual.',
                'domain es obligatorio salvo que ya este guardado en los params del usuario (list_automations, type update_dns_record): revisalo antes de preguntar.',
                'recordName usa "@" para la raiz del dominio.',
                'Confirmá el dominio con el usuario antes de llamar. Ejemplos VALIDOS: "actualiza el DNS de midominio.com", "apunta el dns a mi ip actual".',
            ].join('\n'),
            inputSchema: {
                domain: z
                    .string()
                    .optional()
                    .describe('Dominio a actualizar. Se puede omitir solo si ya esta en los params guardados del usuario.'),
                recordName: z.string().optional().describe('Registro dentro de la zona. "@" es la raiz del dominio.'),
                ttl: z.number().int().min(60).max(86400).optional().describe('TTL en segundos, entre 60 y 86400.'),
                ip: z
                    .string()
                    // La API valida IPv4 con Joi; esto solo evita el round-trip
                    // cuando el modelo manda algo que claramente no es una IP.
                    .regex(/^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/)
                    .optional()
                    .describe('IPv4 explicita. Si se omite, se detecta la IP publica actual.'),
                force: z
                    .boolean()
                    .optional()
                    .describe('true manda el update aunque el registro ya apunte a esa IP. Default: false.'),
                credentialId: credentialIdSchema,
            },
            annotations: MUTATING,
        },
        async (params) => {
            logger.info('[tool:run_hostinger_dns_update]', { domain: params.domain, force: params.force });
            const result = await service.runHostingerDnsUpdate(params);
            logger.info('[tool:run_hostinger_dns_update] done', { success: result?.success, updated: result?.updated });
            return jsonResult(result);
        },
    );
};
