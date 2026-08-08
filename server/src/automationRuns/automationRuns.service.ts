import { AutomationRun } from './automationRuns.interface';
import { AutomationRunModel } from './automationRuns.model';
import { stripSecretFields } from '../core/secretFields';
import { logger } from '../core/logger';

export const createAutomationRun = async (data: AutomationRun): Promise<AutomationRun> => {
    const doc = await AutomationRunModel.create(data);
    return doc.toObject();
};

export const findAutomationRunsByUser = async (userId: string): Promise<AutomationRun[]> => {
    const docs = await AutomationRunModel.find({ userId }).sort({ createdAt: -1 });
    return docs.map((d) => d.toObject());
};

// Safe entry point for the automation routers: strips secret params and persists
// the run. Never throws — a failure to record must not break the automation's
// HTTP response, so errors are only logged.
export const recordAutomationRun = async (run: AutomationRun): Promise<void> => {
    try {
        const params = run.params
            ? await stripSecretFields(run.params, run.automation, run.type, 'params')
            : run.params;
        await createAutomationRun({ ...run, params });
    } catch (error) {
        logger.error('Failed to record automation run', {
            action: 'AUTOMATION_RUN_RECORD',
            error,
            params: { automation: run.automation, type: run.type },
        });
    }
};
