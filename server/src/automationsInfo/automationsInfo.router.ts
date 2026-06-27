import { Response, Router } from 'express';
import { parseQueryParams, UserRequest, validateBody } from '@consus/node-core';
import { validateAuthOrApiKey } from '../auth/auth.middleware';
import {
    createAutomationInfo,
    findAutomationInfoById,
    findAutomationsInfoByUser,
    removeAutomationInfo,
    updateAutomationInfo,
} from './automationsInfo.service';
import {
    createAutomationInfoSchema,
    updateAutomationInfoSchema,
} from './automationsInfo.validations';
import { addUserIdToQuery, addUserToBody } from '../user/user.middleware';

export const automationsInfoRouter = Router();

automationsInfoRouter.use(validateAuthOrApiKey);

automationsInfoRouter.post('', [validateBody(createAutomationInfoSchema), addUserToBody], async (req: UserRequest, res: Response) => {
    const result = await createAutomationInfo({ ...req.body, userId: req.user._id });
    res.json(result);
});

automationsInfoRouter.get('', [parseQueryParams, addUserIdToQuery] ,async (req: UserRequest, res: Response) => {
    const result = await findAutomationsInfoByUser(req.user._id);
    res.json(result);
});

automationsInfoRouter.get('/:id', async (req: UserRequest, res: Response) => {
    const result = await findAutomationInfoById(req.params.id);
    if (!result) {
        return res.status(404).json({ error: 'AutomationInfo not found' });
    }
    res.json(result);
});

automationsInfoRouter.patch('/:id', [validateBody(updateAutomationInfoSchema), addUserToBody], async (req: UserRequest, res: Response) => {
    const result = await updateAutomationInfo(req.params.id, req.body);
    if (!result) {
        return res.status(404).json({ error: 'AutomationInfo not found' });
    }
    res.json(result);
});

automationsInfoRouter.delete('/:id', async (req: UserRequest, res: Response) => {
    const removed = await removeAutomationInfo(req.params.id, req.user._id);
    if (!removed) {
        return res.status(404).json({ error: 'AutomationInfo not found' });
    }
    res.json({ success: true });
});
