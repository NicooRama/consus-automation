import {Router} from 'express';
import {validateBody} from '@consus/node-core';
import {velcRequestSchema} from "./velc.validations";
import {createVelcRequest} from "./velc.actions";
import {validateTokenOrApiKey} from "../../auth/auth.middleware";

export const velcRouter = Router();

velcRouter.use(validateTokenOrApiKey);

velcRouter.post('/request', validateBody(velcRequestSchema), async (req,res,next) => {
    const params = req.body;
    const result = await createVelcRequest(params);
    res.json(result);
});
