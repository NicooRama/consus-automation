import { NextFunction, Response } from 'express';
import { UserRequest, validateToken } from '@consus/node-core';
import { ApiKeyModel } from './apiKey.model';
import { config } from '../core/config';

// Session tokens are the ones this API issues itself from /auth/login and
// /auth/register: an HS256 JWT whose payload is the `{_id, username}` that
// node-core puts straight on `req.user`.
const validateSessionToken = validateToken(config.jwtSecret as string);

export const validateAuthOrApiKey = async (req: UserRequest, res: Response, next: NextFunction) => {
    // A bearer token means a signed-in user: let node-core verify it and answer
    // with its own 401 when it does not check out.
    if (req.header('Authorization')) {
        return validateSessionToken(req, res, next);
    }

    // Otherwise fall back to the API key used by the MCP and other integrations.
    const apiKey = req.headers['x-api-key'] as string;
    if (!apiKey) {
        return res.status(401).json({ error: 'No authentication provided' });
    }

    try {
        const keyDoc = await ApiKeyModel.findOne({ key: apiKey, isActive: true });
        if (!keyDoc) {
            return res.status(401).json({ error: 'Invalid API key' });
        }

        req.user = {
            _id: keyDoc.userId,
            username: keyDoc.username,
        };
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Authentication error' });
    }
};
