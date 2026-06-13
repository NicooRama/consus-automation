import {Router} from 'express';
import {UserRequest, validateBody} from '@consus/node-core';
import {arcaBillingSchema} from "./arca.validations";
import {createArcaBilling, queryArcaBilling} from "./arca.actions";
import {validateTokenOrApiKey} from "../../auth/auth.middleware";
import { findAutomationParams } from "../../automationsInfo/automationsInfo.service";
import { ArcaUser } from './arca.interfaces';

export const arcaRouter = Router();

arcaRouter.use(validateTokenOrApiKey);

arcaRouter.post('/billing', validateBody(arcaBillingSchema), async (req: UserRequest, res) => {
    const params = req.body;
    const automationParams = await findAutomationParams(req.user._id, 'arca', 'billing');
    if (!automationParams) {
        return res.status(400).json({ success: false, message: 'Arca user not found' });
    }
    const user = automationParams.user as ArcaUser;
    delete automationParams.user;
    const result = await createArcaBilling({...automationParams, ...params}, user);
    res.json(result);
});

arcaRouter.get('/billing', async (req: UserRequest, res) => {
    const automationParams = await findAutomationParams(req.user._id, 'arca', 'billing');
    if (!automationParams) {
        return res.status(400).json({ success: false, message: 'Arca user not found' });
    }
    const user = automationParams.user as ArcaUser;
    const result = await queryArcaBilling(user);
    res.json(result);
});
