import {
    addUserToBody as addUserToBodyCore,
    addUserIdToQuery as addUserIdToQueryCore,
    auth0ToUserRequest,
    checkAuth0Jwt,
} from '@consus/node-core';
import {Router} from 'express';

import {config} from "../core/config";

export const userMiddlewares = [
    checkAuth0Jwt({...config.auth0}),
    auth0ToUserRequest(config.auth0.customKey),
];

export const addUserMiddlewares = (router: Router) => {
    router.use(...userMiddlewares);
};

export const addUserToBody = addUserToBodyCore();
export const addUserIdToQuery = addUserIdToQueryCore({exclusive: true});
