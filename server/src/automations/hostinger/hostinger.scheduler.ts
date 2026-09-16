import { schedule, validate, ScheduledTask } from 'node-cron';
import { Result } from '@consus/node-core';
import { logger } from '../../core/logger';
import { config } from '../../core/config';
import { findAutomationsInfoByType } from '../../automationsInfo/automationsInfo.service';
import { decryptSecretFields } from '../../core/secretFields';
import {
    HOSTINGER_AUTOMATION,
    UPDATE_DNS_RECORD_TYPE,
    runHostingerDnsUpdate,
} from './hostinger.service';

const ACTION = 'HOSTINGER_DNS_CRON';
const TASK_NAME = 'hostinger-dns-update';

/**
 * Runs every stored `update_dns_record` automation, one per configured domain.
 * Scheduled runs are only logged, not recorded in the automation run history,
 * and the action itself skips the write when the record already points at the
 * current IP.
 */
export const runHostingerDnsCronTick = async (): Promise<void> => {
    try {
        const automations = await findAutomationsInfoByType(HOSTINGER_AUTOMATION, UPDATE_DNS_RECORD_TYPE);

        if (!automations.length) return;

        logger.info('Running scheduled Hostinger DNS update', {
            action: ACTION,
            result: Result.IN_PROGRESS,
            params: { count: automations.length },
        });

        // Sequential on purpose: a handful of domains at most, and it keeps the
        // public-IP lookups from firing all at once.
        for (const automation of automations) {
            try {
                const params = await decryptSecretFields(
                    automation.params,
                    HOSTINGER_AUTOMATION,
                    UPDATE_DNS_RECORD_TYPE,
                    'params',
                );
                const { body } = await runHostingerDnsUpdate({
                    userId: automation.userId,
                    credentialId: automation.credentialId,
                    params,
                    recordRun: false,
                });
                logger.info('Scheduled Hostinger DNS update finished', {
                    action: ACTION,
                    result: body.success ? Result.SUCCESS : Result.FAIL,
                    params: {
                        automationInfoId: automation._id,
                        domain: params?.domain,
                        ip: body.ip,
                        updated: body.updated,
                        message: body.message,
                    },
                });
            } catch (error) {
                // One misconfigured automation must not stop the others.
                logger.error('Scheduled Hostinger DNS update failed', {
                    action: ACTION,
                    error,
                    params: { automationInfoId: automation._id },
                });
            }
        }
    } catch (error) {
        logger.error('Hostinger DNS cron tick failed', { action: ACTION, error });
    }
};

/**
 * Starts the recurring DNS update. No-op on serverless deployments, where there
 * is no long-lived process to hold the schedule (and where the detected public
 * IP would be the platform's, not this machine's).
 */
export const startHostingerDnsCron = (): ScheduledTask | null => {
    const { dnsCronEnabled, dnsCron } = config.hostinger;

    if (!dnsCronEnabled) {
        logger.info('Hostinger DNS cron disabled', { action: ACTION, result: Result.SUCCESS });
        return null;
    }

    if (!validate(dnsCron)) {
        logger.error('Invalid Hostinger DNS cron expression, scheduler not started', {
            action: ACTION,
            error: new Error(`Invalid cron expression: ${dnsCron}`),
            params: { dnsCron },
        });
        return null;
    }

    // `noOverlap` skips a tick if the previous one is still running, so a slow
    // Hostinger response can't pile up executions.
    const task = schedule(dnsCron, () => runHostingerDnsCronTick(), {
        name: TASK_NAME,
        noOverlap: true,
    });

    logger.info('Hostinger DNS cron scheduled', {
        action: ACTION,
        result: Result.SUCCESS,
        params: { dnsCron, nextRun: task.getNextRun() },
    });

    return task;
};
