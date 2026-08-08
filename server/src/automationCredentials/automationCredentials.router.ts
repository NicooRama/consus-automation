import { Response, Router } from 'express';
import { parseQueryParams, UserRequest, validateBody } from '@consus/node-core';
import { validateAuthOrApiKey } from '../auth/auth.middleware';
import {
    createAutomationCredential,
    findAutomationCredentialById,
    findAutomationCredentialsByUser,
    updateAutomationCredential,
    removeAutomationCredential,
} from './automationCredentials.service';
import { stripSecretFields } from '../core/secretFields';
import {
    createAutomationCredentialSchema,
    updateAutomationCredentialSchema,
} from './automationCredentials.validations';
import { addUserIdToQuery, addUserToBody } from '../user/user.middleware';

export const automationCredentialsRouter = Router();

automationCredentialsRouter.use(validateAuthOrApiKey);

automationCredentialsRouter.post('', [validateBody(createAutomationCredentialSchema), addUserToBody], async (req: UserRequest, res: Response) => {
    const result = await createAutomationCredential({ ...req.body, userId: req.user._id });
    res.json(result);
});

automationCredentialsRouter.get('', [parseQueryParams, addUserIdToQuery], async (req: UserRequest, res: Response) => {
    const result = await findAutomationCredentialsByUser(req.user._id);
    res.json(result);
});

automationCredentialsRouter.get('/:id', async (req: UserRequest, res: Response) => {
    const result = await findAutomationCredentialById(req.params.id, req.user._id);
    if (!result) {
        return res.status(404).json({ error: 'AutomationCredential not found' });
    }
    // Never hand password fields (encrypted or plain) to the edit form.
    const credentials = await stripSecretFields(result.credentials, result.automation, result.type, 'credentials');
    res.json({ ...result, credentials });
});

automationCredentialsRouter.patch('/:id', [validateBody(updateAutomationCredentialSchema), addUserToBody], async (req: UserRequest, res: Response) => {
    const result = await updateAutomationCredential(req.params.id, req.body);
    if (!result) {
        return res.status(404).json({ error: 'AutomationCredential not found' });
    }
    res.json(result);
});

automationCredentialsRouter.delete('/:id', async (req: UserRequest, res: Response) => {
    const removed = await removeAutomationCredential(req.params.id, req.user._id);
    if (!removed) {
        return res.status(404).json({ error: 'AutomationCredential not found' });
    }
    res.json({ success: true });
});
