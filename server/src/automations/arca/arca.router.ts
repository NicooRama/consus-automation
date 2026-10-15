import {Response, Router} from 'express';
import {LoggedRequest, Result, UserRequest, validateBody} from '@consus/node-core';
import {arcaBillingSchema} from "./arca.validations";
import {createArcaBilling, queryArcaBilling} from "./arca.actions";
import {validateAuthOrApiKey} from "../../auth/auth.middleware";
import { findAutomationParams } from "../../automationsInfo/automationsInfo.service";
import { recordAutomationRun } from "../../automationRuns/automationRuns.service";
import { ConsusAutomationApiError } from "../../core/consusAutomationApi.error";
import { logger } from "../../core/logger";
import { ARCA_AUTOMATION, resolveArcaUser } from './arca.service';

type ArcaRequest = UserRequest & LoggedRequest;

// A precondition failed (credentials missing, undecryptable, malformed...):
// record the run, log it and answer with the specific status and message.
// Anything else is unexpected and goes on to the error middleware.
const handlePreconditionError = async (
    error: unknown,
    req: ArcaRequest,
    res: Response,
    type: string,
    params?: Record<string, any>,
) => {
    if (!(error instanceof ConsusAutomationApiError)) throw error;
    logger.error(`ARCA ${type} precondition failed: ${error.friendlyMessage}`, {
        req,
        error,
        params: { status: error.status },
    });
    await recordAutomationRun({
        userId: req.user._id,
        automation: ARCA_AUTOMATION,
        type,
        status: 'error',
        message: error.friendlyMessage,
        params,
    });
    return res.status(error.status).json({
        success: false,
        message: error.friendlyMessage,
        logId: req.logId,
    });
};

export const arcaRouter = Router();

arcaRouter.use(validateAuthOrApiKey);

arcaRouter.post('/billing', validateBody(arcaBillingSchema), async (req: ArcaRequest, res) => {
    const type = 'add_billing';
    const { credentialId, ...params } = req.body;
    logger.info('ARCA billing requested', {
        req,
        result: Result.IN_PROGRESS,
        params: { amount: params.amount, submit: params.submit, credentialId },
    });

    let user;
    let mergedParams = params;
    try {
        user = await resolveArcaUser(req.user._id, credentialId);
        const automationParams = await findAutomationParams(req.user._id, ARCA_AUTOMATION, type);
        mergedParams = { ...automationParams, ...params };
    } catch (error) {
        return handlePreconditionError(error, req, res, type, params);
    }

    const start = Date.now();
    const result = await createArcaBilling(mergedParams, user);
    const durationMs = Date.now() - start;
    await recordAutomationRun({
        userId: req.user._id,
        automation: ARCA_AUTOMATION,
        type,
        status: result.success ? 'success' : 'error',
        message: result.message,
        params: mergedParams,
        durationMs,
    });
    logger.info(`ARCA billing ${result.success ? 'finished' : 'failed'}`, {
        req,
        result: result.success ? Result.SUCCESS : Result.FAIL,
        params: { durationMs, message: result.message },
    });
    res.json({ ...result, logId: req.logId });
});

arcaRouter.get('/billing', async (req: ArcaRequest, res) => {
    const type = 'query_billing';
    const credentialId = req.query.credentialId as string | undefined;
    logger.info('ARCA billing query requested', { req, result: Result.IN_PROGRESS, params: { credentialId } });

    let user;
    try {
        user = await resolveArcaUser(req.user._id, credentialId);
    } catch (error) {
        return handlePreconditionError(error, req, res, type);
    }

    const start = Date.now();
    const result = await queryArcaBilling(user);
    const durationMs = Date.now() - start;
    await recordAutomationRun({
        userId: req.user._id,
        automation: ARCA_AUTOMATION,
        type,
        status: result.success ? 'success' : 'error',
        message: result.message,
        result: { amount: result.amount },
        durationMs,
    });
    logger.info(`ARCA billing query ${result.success ? 'finished' : 'failed'}`, {
        req,
        result: result.success ? Result.SUCCESS : Result.FAIL,
        params: { durationMs, amount: result.amount, message: result.message },
    });
    res.json({ ...result, logId: req.logId });
});
