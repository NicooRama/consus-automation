import { NextFunction, Response } from 'express';
import { UserRequest, auth0ToUserRequest, checkAuth0Jwt } from '@consus/node-core';
import { ApiKeyModel } from './apiKey.model';
import { config } from '../core/config';

const auth0Middleware = [
    checkAuth0Jwt({...config.auth0}),
    auth0ToUserRequest(config.auth0.customKey),
];

export const validateAuthOrApiKey = async (req: UserRequest, res: Response, next: NextFunction) => {
    // Try Auth0 first
    try {
        for (const middleware of auth0Middleware) {
            await new Promise<void>((resolve, reject) => {
                middleware(req as any, res, (error: any) => {
                    if (error) reject(error);
                    else resolve();
                });
            });
        }
        if (req.user) {
            return next();
        }
    } catch (error) {
        // Auth0 failed, fall back to API key validation
    }

    // Try API key validation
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
