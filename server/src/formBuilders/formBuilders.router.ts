import { Response, Router } from 'express';
import { UserRequest, validateBody } from '@consus/node-core';
import { validateAuthOrApiKey } from '../auth/auth.middleware';
import { validateAdmin } from '../user/roles/role.middlewares';
import {
    createFormBuilder,
    findAllFormBuilders,
    findFormBuilderById,
    findFormBuilderByAutomationType,
    updateFormBuilder,
    removeFormBuilder,
} from './formBuilders.service';
import {
    createFormBuilderSchema,
    updateFormBuilderSchema,
} from './formBuilders.validations';

export const formBuildersRouter = Router();

formBuildersRouter.use(validateAuthOrApiKey);
formBuildersRouter.use(validateAdmin);

formBuildersRouter.post('', validateBody(createFormBuilderSchema), async (req: UserRequest, res: Response) => {
    const result = await createFormBuilder(req.body);
    res.json(result);
});

formBuildersRouter.get('', async (req: UserRequest, res: Response) => {
    const { automation, type, category } = req.query;
    if (automation && type) {
        const result = await findFormBuilderByAutomationType(
            automation as string,
            type as string,
            (category as string) || 'params',
        );
        return res.json(result);
    }
    const results = await findAllFormBuilders();
    res.json(results);
});

formBuildersRouter.get('/:id', async (req: UserRequest, res: Response) => {
    const result = await findFormBuilderById(req.params.id);
    if (!result) {
        return res.status(404).json({ error: 'FormBuilder not found' });
    }
    res.json(result);
});

formBuildersRouter.patch('/:id', validateBody(updateFormBuilderSchema), async (req: UserRequest, res: Response) => {
    const result = await updateFormBuilder(req.params.id, req.body);
    if (!result) {
        return res.status(404).json({ error: 'FormBuilder not found' });
    }
    res.json(result);
});

formBuildersRouter.delete('/:id', async (req: UserRequest, res: Response) => {
    const removed = await removeFormBuilder(req.params.id);
    if (!removed) {
        return res.status(404).json({ error: 'FormBuilder not found' });
    }
    res.json({ success: true });
});
