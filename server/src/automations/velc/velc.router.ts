import {Router} from 'express';
import {UserRequest, validateBody} from '@consus/node-core';
import {velcRequestSchema} from "./velc.validations";
import {createVelcRequest} from "./velc.actions";
import {validateAuthOrApiKey} from "../../auth/auth.middleware";
import {recordAutomationRun} from "../../automationRuns/automationRuns.service";

export const velcRouter = Router();

velcRouter.use(validateAuthOrApiKey);

velcRouter.post('/request', validateBody(velcRequestSchema), async (req: UserRequest, res) => {
    const params = req.body;
    const start = Date.now();
    const result = await createVelcRequest(params);
    await recordAutomationRun({
        userId: req.user._id,
        automation: 'velc',
        type: 'money_request',
        status: result.success ? 'success' : 'error',
        message: result.message,
        params,
        result: { confirmationUrl: result.confirmationUrl },
        durationMs: Date.now() - start,
    });
    res.json(result);
});
