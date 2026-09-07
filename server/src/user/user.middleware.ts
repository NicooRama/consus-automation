import {
    addUserToBody as addUserToBodyCore,
    addUserIdToQuery as addUserIdToQueryCore,
} from '@consus/node-core';
import {Router} from 'express';

import {validateAuthOrApiKey} from "../auth/auth.middleware";

export const userMiddlewares = [validateAuthOrApiKey];

export const addUserMiddlewares = (router: Router) => {
    router.use(...userMiddlewares);
};

export const addUserToBody = addUserToBodyCore();
export const addUserIdToQuery = addUserIdToQueryCore({exclusive: true});
