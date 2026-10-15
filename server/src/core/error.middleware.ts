import { NextFunction, Response } from "express";
import { ApiLogger, LoggedRequest } from "@consus/node-core";
import { constants } from "http2";
import { ConsusAutomationApiError } from "./consusAutomationApi.error";

export const createConsusAutomationApiErrorHandler = (logger: ApiLogger) => {
    return (error: Error, req: LoggedRequest, res: Response, next: NextFunction): Response | void => {
        if (error instanceof ConsusAutomationApiError) {
            logger.error(error.friendlyMessage, { req, error });
            if (res.headersSent) return next(error);
            return res.status(error.status).json({
                success: false,
                status: error.status,
                title: error.message,
                message: error.friendlyMessage,
                logId: req.logId,
            });
        }

        logger.error('Unexpected error', { req, error });
        // The handler already answered; let Express close the connection.
        if (res.headersSent) return next(error);
        return res.status(constants.HTTP_STATUS_INTERNAL_SERVER_ERROR).json({
            success: false,
            status: constants.HTTP_STATUS_INTERNAL_SERVER_ERROR,
            title: 'Internal error',
            message: `Unexpected error: ${error?.message ?? error}`,
            logId: req.logId,
        });
    };
};
