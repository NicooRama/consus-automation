/**
 * End to end contra ARCA real, con Chromium (Playwright) y un usuario real. No
 * corre en `npm test`: hace falta el navegador, red y credenciales. Para correrlo:
 *
 *     npx playwright install chromium
 *     ARCA_CUIL=... ARCA_PASSWORD=... npm run test:e2e
 *
 * Con `submit: false` arma la factura pero no la emite.
 */
import { createArcaBilling, queryArcaBilling } from '../arca.actions';
import { ArcaUser, CreateArcaBillingParams } from '../arca.interfaces';

jest.setTimeout(120_000);

const user: ArcaUser = {
    cuil: process.env.ARCA_CUIL || '',
    password: process.env.ARCA_PASSWORD || '',
};

const describeE2e = process.env.RUN_E2E === 'true' && user.cuil && user.password ? describe : describe.skip;

describeE2e('createArcaBilling (e2e)', () => {
    it('should create an arca billing', async () => {
        const params: CreateArcaBillingParams = {
            amount: 1000000,
            submit: false,
        };

        const result = await createArcaBilling(params, user);

        expect(result).toEqual({
            success: true,
        });
    });
});

describeE2e('queryArcaBilling (e2e)', () => {
    it('should query the total billed amount', async () => {
        const result = await queryArcaBilling(user);

        expect(result).toHaveProperty('amount');
        expect(typeof result.amount).toBe('number');
        expect(result.amount).toBeGreaterThan(0);
        expect(Number.isNaN(result.amount)).toBe(false);
    });
});
