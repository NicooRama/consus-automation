import {Router} from 'express';
import {UserRequest, validateBody} from '@consus/node-core';
import {arcaBillingSchema} from "./arca.validations";
import {createArcaBilling, queryArcaBilling} from "./arca.actions";
import {validateAuthOrApiKey} from "../../auth/auth.middleware";
import { findAutomationParams } from "../../automationsInfo/automationsInfo.service";
import { findAutomationCredentialById, findAutomationCredentials } from "../../automationCredentials/automationCredentials.service";
import { decryptSecretFields } from "../../core/secretFields";
import { recordAutomationRun } from "../../automationRuns/automationRuns.service";
import { ArcaUser } from './arca.interfaces';

// Credentials are stored with password fields encrypted; decrypt them here,
// at the point where the server actually uses them to log into ARCA.
const resolveArcaUser = async (userId: string, credentialId?: string): Promise<ArcaUser | null> => {
    if (credentialId) {
        const doc = await findAutomationCredentialById(credentialId, userId);
        if (!doc?.credentials) return null;
        const credentials = await decryptSecretFields(doc.credentials, doc.automation, doc.type, 'credentials');
        return (credentials?.user as ArcaUser) ?? null;
    }
    const credentials = await findAutomationCredentials(userId, 'arca', 'billing');
    if (!credentials) return null;
    const decrypted = await decryptSecretFields(credentials, 'arca', 'billing', 'credentials');
    return (decrypted?.user as ArcaUser) ?? null;
};

export const arcaRouter = Router();

arcaRouter.use(validateAuthOrApiKey);

arcaRouter.post('/billing', validateBody(arcaBillingSchema), async (req: UserRequest, res) => {
    const { credentialId, ...params } = req.body;
    const user = await resolveArcaUser(req.user._id, credentialId);
    if (!user) {
        await recordAutomationRun({
            userId: req.user._id,
            automation: 'arca',
            type: 'add_billing',
            status: 'error',
            message: 'Arca credentials not found',
            params,
        });
        return res.status(400).json({ success: false, message: 'Arca credentials not found' });
    }
    const automationParams = await findAutomationParams(req.user._id, 'arca', 'add_billing');
    const mergedParams = { ...automationParams, ...params };
    const start = Date.now();
    const result = await createArcaBilling(mergedParams, user);
    await recordAutomationRun({
        userId: req.user._id,
        automation: 'arca',
        type: 'add_billing',
        status: result.success ? 'success' : 'error',
        message: result.message,
        params: mergedParams,
        durationMs: Date.now() - start,
    });
    res.json(result);
});

arcaRouter.get('/billing', async (req: UserRequest, res) => {
    const credentialId = req.query.credentialId as string | undefined;
    const user = await resolveArcaUser(req.user._id, credentialId);
    if (!user) {
        await recordAutomationRun({
            userId: req.user._id,
            automation: 'arca',
            type: 'query_billing',
            status: 'error',
            message: 'Arca credentials not found',
        });
        return res.status(400).json({ success: false, message: 'Arca credentials not found' });
    }
    const start = Date.now();
    const result = await queryArcaBilling(user);
    await recordAutomationRun({
        userId: req.user._id,
        automation: 'arca',
        type: 'query_billing',
        status: 'success',
        result: { amount: result.amount },
        durationMs: Date.now() - start,
    });
    res.json(result);
});
