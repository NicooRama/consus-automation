import { NextFunction, Response } from 'express';
import { ApiError, LoggedRequest, Result, UserRequest } from '@consus/node-core';
import { constants } from 'http2';
import { logger } from '../core/logger';
import { login, register } from './auth.service';

const registerUser = async (req: LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { username, password } = req.body;
    logger.info('Registering user', { req, result: Result.IN_PROGRESS, params: { username } });
    try {
        const result = await register(username, password);
        res.status(constants.HTTP_STATUS_CREATED).json(result);
        logger.info('User registered successfully', { req, result: Result.SUCCESS, params: { username } });
    } catch (e) {
        logger.error('Error found on registering user', { req, error: e });
        return next(e);
    }
};

const loginUser = async (req: LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { username, password } = req.body;
    logger.info('Logging user in', { req, result: Result.IN_PROGRESS, params: { username } });
    try {
        const result = await login(username, password);
        res.json(result);
        logger.info('User logged in successfully', { req, result: Result.SUCCESS, params: { username } });
    } catch (e) {
        logger.error('Failed login attempt', { req, error: e });
        return next(e);
    }
};

/** Echoes back the user behind the credentials, so the client can restore a session. */
const me = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user?._id) {
        return next(new ApiError(constants.HTTP_STATUS_UNAUTHORIZED, 'Unauthorized', 'User is not authenticated'));
    }
    res.json({ _id: req.user._id, username: req.user.username });
};

export const authController = {
    register: registerUser,
    login: loginUser,
    me,
};
