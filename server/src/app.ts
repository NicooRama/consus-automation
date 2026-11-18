import './core/asyncErrors';
import express, { Request, Response } from 'express';
import compression from "compression";
import bodyParser from "body-parser";
import {apiRateLimit, authRateLimit, bodyParserErrorMiddleware, corsMiddleware, helmetMiddleware} from "./core/security";
import * as path from "path";
import { connectToMongo } from "./core/mongo";
import { config } from "./core/config";
import { logger } from "./core/logger";
import { logId, Result, createErrorHandlerMiddleware, uncaughtExceptionHandler } from "@consus/node-core";
import { createConsusAutomationApiErrorHandler } from "./core/error.middleware";
import { requestLogger } from "./core/requestLogger.middleware";
import { logMissingConfig } from "./core/config";
import { healthRouter } from "./health/health.router";
import {velcRouter} from "./automations/velc/velc.router";
import {arcaRouter} from "./automations/arca/arca.router";
import {hostingerRouter} from "./automations/hostinger/hostinger.router";
import {startHostingerDnsCron} from "./automations/hostinger/hostinger.scheduler";
import {automationsInfoRouter} from "./automationsInfo/automationsInfo.router";
import {formBuildersRouter} from "./formBuilders/formBuilders.router";
import {automationCredentialsRouter} from "./automationCredentials/automationCredentials.router";
import {automationRunsRouter} from "./automationRuns/automationRuns.router";
import {roleRouter} from "./user/roles/role.router";
import {authRouter} from "./auth/auth.router";

const app = express();
connectToMongo();

const baseUrl = '/consus-automation';
const apiBaseUrl = `${baseUrl}/api`;

/* En producción hay un proxy adelante (nginx, y la red de Docker): se le cree el
   X-Forwarded-For solo a ese, así el rate limit ve la IP real y no se puede falsear. */
app.set('trust proxy', 'loopback, uniquelocal');

app.use(logId);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());
app.use(bodyParser.urlencoded({extended: false, limit: '1mb'}));
app.use(bodyParser.json({limit: '5mb'}));

app.use(apiBaseUrl, apiRateLimit);
app.use([`${apiBaseUrl}/auth/login`, `${apiBaseUrl}/auth/register`], authRateLimit);
app.use(apiBaseUrl, requestLogger);

app.use(`${apiBaseUrl}/health`, healthRouter);
app.use(`${apiBaseUrl}/auth`, authRouter);
app.use(`${apiBaseUrl}/velc`, velcRouter);
app.use(`${apiBaseUrl}/arca`, arcaRouter);
app.use(`${apiBaseUrl}/hostinger`, hostingerRouter);
app.use(`${apiBaseUrl}/automations-info`, automationsInfoRouter);
app.use(`${apiBaseUrl}/form-builders`, formBuildersRouter);
app.use(`${apiBaseUrl}/automation-credentials`, automationCredentialsRouter);
app.use(`${apiBaseUrl}/automation-runs`, automationRunsRouter);
app.use(`${apiBaseUrl}/user/roles`, roleRouter);

app.use(express.static(path.join(__dirname, '../../client/build')));
app.use(baseUrl, express.static(path.join(__dirname, '../../client/build')));

app.get(`**`, (_req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, '../../client/build/index.html'));
});

app.use(bodyParserErrorMiddleware);
app.use(createErrorHandlerMiddleware(logger));
app.use(createConsusAutomationApiErrorHandler(logger));
uncaughtExceptionHandler(logger);
process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection', {
        action: 'UNHANDLED_REJECTION',
        error: reason instanceof Error ? reason : new Error(String(reason)),
    });
});
logMissingConfig(logger);

if (!process.env.VERCEL) {
    app.listen(config.port, () => {
        logger.info(`App listening in port: ${config.port}`, {
            action: 'SERVER_START',
            result: Result.SUCCESS,
            params: {
                mode: process.env.NODE_ENV || 'development',
            }
        });
    });

    // Schedulers only run where there is a long-lived process (pm2 / docker),
    // never on serverless.
    startHostingerDnsCron();
}

export default app;
