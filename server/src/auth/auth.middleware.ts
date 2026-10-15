import { NextFunction, Response } from 'express';
import { LoggedRequest, Result, UserRequest, validateToken } from '@consus/node-core';
import { ApiKeyModel } from './apiKey.model';
import { config } from '../core/config';
import { logger } from '../core/logger';

// Session tokens are the ones this API issues itself from /auth/login and
// /auth/register: an HS256 JWT whose payload is the `{_id, username}` that
// node-core puts straight on `req.user`.
const validateSessionToken = validateToken(config.jwtSecret as string);

const ACTION = 'AUTHENTICATION';

const reject = (req: UserRequest, res: Response, status: number, error: string) => {
    logger.info(`Authentication rejected: ${error}`, {
        req: req as unknown as LoggedRequest,
        result: Result.FAIL,
        params: { status },
    });
    return res.status(status).json({ success: false, error, message: error });
};

export const validateAuthOrApiKey = async (req: UserRequest, res: Response, next: NextFunction) => {
    // A bearer token means a signed-in user: let node-core verify it and answer
    // with its own 401 when it does not check out.
    if (req.header('Authorization')) {
        if (!config.jwtSecret) {
            logger.error('JWT_SECRET is not set; bearer tokens cannot be verified', {
                req: req as unknown as LoggedRequest,
                action: ACTION,
                error: new Error('JWT_SECRET is not set'),
            });
            return res.status(500).json({
                success: false,
                error: 'Server misconfigured: JWT_SECRET is not set, bearer tokens cannot be verified',
                message: 'Server misconfigured: JWT_SECRET is not set, bearer tokens cannot be verified',
            });
        }
        return validateSessionToken(req, res, next);
    }

    // Otherwise fall back to the API key used by the MCP and other integrations.
    const apiKey = req.headers['x-api-key'] as string;
    if (!apiKey) {
        return reject(req, res, 401, 'No authentication provided: send an Authorization bearer token or an x-api-key header');
    }

    try {
        const keyDoc = await ApiKeyModel.findOne({ key: apiKey, isActive: true });
        if (!keyDoc) {
            return reject(req, res, 401, 'Invalid API key: it does not exist or is inactive');
        }

        req.user = {
            _id: keyDoc.userId,
            username: keyDoc.username,
        };
        next();
    } catch (error) {
        logger.error('Could not validate API key', {
            req: req as unknown as LoggedRequest,
            action: ACTION,
            error,
        });
        const message = `Authentication error: could not validate the API key (${error?.message ?? error})`;
        return res.status(500).json({ success: false, error: message, message });
    }
};
