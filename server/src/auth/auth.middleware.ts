import { NextFunction, Response } from 'express';
import { UserRequest } from '@consus/node-core';
import { ApiKeyModel } from './apiKey.model';
import { validateToken } from '../user/user.middleware';

export const validateTokenOrApiKey = async (req: UserRequest, res: Response, next: NextFunction) => {
    if (req.header('Authorization')) {
        try {
            await new Promise<void>((resolve, reject) => {
                validateToken(req, res, (error: any) => {
                    if (error) reject(error);
                    else resolve();
                });
            });
            if (req.user) {
                return next();
            }
        } catch (error) {
            return next(error);
        }
    }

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
