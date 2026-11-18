/**
 * End to end contra el sitio real de VELC, con Chromium (Playwright). No corre en
 * `npm test`: hace falta el navegador instalado y red. Para correrlo:
 *
 *     npx playwright install chromium
 *     npm run test:e2e
 *
 * Con `submit: false` completa el formulario pero no manda el pedido.
 */
import { createVelcRequest } from '../velc.actions';
import { CreateVelcRequestParams, ReceiveType } from "../velc.interfaces";

jest.setTimeout(120_000);

const describeE2e = process.env.RUN_E2E === 'true' ? describe : describe.skip;

const params = (receiveType: ReceiveType): CreateVelcRequestParams => ({
    receiveAmount: 1000000,
    receiveType,
    name: 'Test User',
    mail: 'test@example.com',
    phone: '1100000000',
    time: '16:30',
    submit: false,
});

describeE2e('createVelcRequest (e2e)', () => {
    it.each<ReceiveType>(['cash_ars', 'cash_usd'])('completa un pedido de USDT a %s', async (receiveType) => {
        const result = await createVelcRequest(params(receiveType));

        expect(result).toEqual({ success: true });
    });
});
