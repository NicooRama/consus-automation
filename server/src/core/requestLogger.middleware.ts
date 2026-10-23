import { NextFunction, Response } from 'express';
import { LoggedRequest, Result } from '@consus/node-core';
import { logger } from './logger';

// Logs every API request when it starts and when its response is sent, with
// status and duration. The logId (also returned in the X-Log-Id header and in
// error bodies) ties together every log line of a single request.
export const requestLogger = (req: LoggedRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.setHeader('X-Log-Id', req.logId);

    logger.info('Request received', {
        req,
        result: Result.IN_PROGRESS,
        params: Object.keys(req.query ?? {}).length ? { query: req.query } : {},
    });

    // Failures are logged with their stack where they happen (error middleware,
    // auth, automations); this line only closes the request.
    res.on('finish', () => {
        logger.info('Request completed', {
            req,
            result: res.statusCode >= 400 ? Result.FAIL : Result.SUCCESS,
            params: { status: res.statusCode, durationMs: Date.now() - start },
        });
    });

    next();
};
