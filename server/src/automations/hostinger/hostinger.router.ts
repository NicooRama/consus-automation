import { Router } from 'express';
import { UserRequest, validateBody } from '@consus/node-core';
import { hostingerDnsRecordSchema } from './hostinger.validations';
import {
    HOSTINGER_AUTOMATION,
    UPDATE_DNS_RECORD_TYPE,
    runHostingerDnsUpdate,
    stripEmptyValues,
} from './hostinger.service';
import { validateAuthOrApiKey } from '../../auth/auth.middleware';
import { findAutomationParams } from '../../automationsInfo/automationsInfo.service';

export const hostingerRouter = Router();

hostingerRouter.use(validateAuthOrApiKey);

hostingerRouter.post('/dns', validateBody(hostingerDnsRecordSchema), async (req: UserRequest, res) => {
    const { credentialId, ...body } = req.body;
    // Stored params act as defaults; anything sent in the request overrides them.
    const automationParams = await findAutomationParams(
        req.user._id,
        HOSTINGER_AUTOMATION,
        UPDATE_DNS_RECORD_TYPE,
    );
    const params = {
        ...stripEmptyValues(automationParams ?? {}),
        ...stripEmptyValues(body),
    };

    const { statusCode, body: result } = await runHostingerDnsUpdate({
        userId: req.user._id,
        credentialId,
        params,
    });
    res.status(statusCode).json(result);
});
