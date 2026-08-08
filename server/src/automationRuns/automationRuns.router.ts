import { Response, Router } from 'express';
import { parseQueryParams, UserRequest } from '@consus/node-core';
import { validateAuthOrApiKey } from '../auth/auth.middleware';
import { findAutomationRunsByUser } from './automationRuns.service';
import { addUserIdToQuery } from '../user/user.middleware';

export const automationRunsRouter = Router();

automationRunsRouter.use(validateAuthOrApiKey);

automationRunsRouter.get('', [parseQueryParams, addUserIdToQuery], async (req: UserRequest, res: Response) => {
    const result = await findAutomationRunsByUser(req.user._id);
    res.json(result);
});
