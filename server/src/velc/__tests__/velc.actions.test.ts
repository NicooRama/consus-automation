import { createVelcRequest } from '../velc.actions';
import {CreateVelcRequestParams} from "../velc.interfaces";

jest.setTimeout(120_000);

describe('createVelcRequest', () => {
    it('should create an usdt to cash ars request', async () => {
        const params: CreateVelcRequestParams = {
            receiveAmount: 1000000,
            receiveType: 'cash_ars',
            name: 'Test User',
            mail: 'test@example.com',
            phone: '1130702837',
            time: '16:30',
            submit: false,
        };

        const result = await createVelcRequest(params);

        expect(result).toBe({
            success: true
        });
    });

    it('should create an usdt to cash usd request', async () => {
        const params: CreateVelcRequestParams = {
            receiveAmount: 1000000,
            receiveType: 'cash_ars',
            name: 'Test User',
            mail: 'test@example.com',
            phone: '1130702837',
            time: '16:30',
            submit: false,
        };

        const result = await createVelcRequest(params);

        expect(result).toBe({
            success: false
        });
    });
});
