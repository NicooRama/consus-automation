import { createArcaBilling } from '../arca.actions';
import { CreateArcaBillingParams } from '../arca.interfaces';

jest.setTimeout(120_000);

describe('createArcaBilling', () => {
    it('should create an arca billing', async () => {
        const params: CreateArcaBillingParams = {
            amount: 1000000,
            submit: false,
        };

        const result = await createArcaBilling(params, {
            cuil: '20381760171',
            password: '46125089Aabcc$',
        });

        expect(result).toEqual({
            success: true,
        });
    });
});
