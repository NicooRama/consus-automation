import { createArcaBilling, queryArcaBilling } from '../arca.actions';
import { ArcaUser, CreateArcaBillingParams } from '../arca.interfaces';

jest.setTimeout(120_000);

const user: ArcaUser = {
    cuil: '20381760171',
    password: '46125089Aabcc$',
};

describe('createArcaBilling', () => {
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

describe('queryArcaBilling', () => {
    it('should query the total billed amount', async () => {
        const result = await queryArcaBilling(user);

        expect(result).toHaveProperty('amount');
        expect(typeof result.amount).toBe('number');
        expect(result.amount).toBeGreaterThan(0);
        expect(Number.isNaN(result.amount)).toBe(false);
    });
});
