import { updateDnsRecord } from './hostinger.actions';
import { HostingerCredentials, UpdateDnsRecordParams, UpdateDnsRecordResult } from './hostinger.interfaces';
import {
    findAutomationCredentialById,
    findAutomationCredentials,
} from '../../automationCredentials/automationCredentials.service';
import { decryptSecretFields } from '../../core/secretFields';
import { recordAutomationRun } from '../../automationRuns/automationRuns.service';

export const HOSTINGER_AUTOMATION = 'hostinger';
export const UPDATE_DNS_RECORD_TYPE = 'update_dns_record';

// The API token is stored encrypted; decrypt it here, at the point where the
// server actually calls Hostinger.
export const resolveHostingerCredentials = async (
    userId: string,
    credentialId?: string,
): Promise<HostingerCredentials | null> => {
    if (credentialId) {
        const doc = await findAutomationCredentialById(credentialId, userId);
        if (!doc?.credentials) return null;
        const credentials = await decryptSecretFields(doc.credentials, doc.automation, doc.type, 'credentials');
        return credentials?.apiToken ? (credentials as HostingerCredentials) : null;
    }
    const credentials = await findAutomationCredentials(userId, HOSTINGER_AUTOMATION, 'dns');
    if (!credentials) return null;
    const decrypted = await decryptSecretFields(credentials, HOSTINGER_AUTOMATION, 'dns', 'credentials');
    return decrypted?.apiToken ? (decrypted as HostingerCredentials) : null;
};

// Fields left blank in the run modal arrive as '' — drop them so the action's
// defaults (and the stored params) apply.
export const stripEmptyValues = (params: Record<string, any>): Record<string, any> =>
    Object.fromEntries(Object.entries(params ?? {}).filter(([, value]) => value !== '' && value != null));

interface RunDnsUpdateInput {
    userId: string;
    credentialId?: string;
    // Fully resolved params. Callers merge stored automation params with any
    // per-run overrides before getting here.
    params: Record<string, any>;
    // Whether to store the run in the automation run history. The scheduler
    // passes false so cron runs don't flood it.
    recordRun?: boolean;
}

interface RunDnsUpdateOutput {
    statusCode: number;
    body: UpdateDnsRecordResult;
}

/**
 * Resolves credentials, runs the DNS update and, unless `recordRun` is false,
 * records the run. Shared by the HTTP route and the scheduler so both behave
 * identically; only manual runs show up in the run history.
 */
export const runHostingerDnsUpdate = async ({
    userId,
    credentialId,
    params,
    recordRun = true,
}: RunDnsUpdateInput): Promise<RunDnsUpdateOutput> => {
    const cleanParams = stripEmptyValues(params);

    const fail = async (message: string): Promise<RunDnsUpdateOutput> => {
        if (recordRun) await recordAutomationRun({
            userId,
            automation: HOSTINGER_AUTOMATION,
            type: UPDATE_DNS_RECORD_TYPE,
            status: 'error',
            message,
            params: cleanParams,
        });
        return { statusCode: 400, body: { success: false, message } };
    };

    const credentials = await resolveHostingerCredentials(userId, credentialId);
    if (!credentials) return fail('Hostinger credentials not found');
    if (!cleanParams.domain) return fail('Domain is required');

    const start = Date.now();
    const result = await updateDnsRecord(cleanParams as UpdateDnsRecordParams, credentials);
    if (recordRun) await recordAutomationRun({
        userId,
        automation: HOSTINGER_AUTOMATION,
        type: UPDATE_DNS_RECORD_TYPE,
        status: result.success ? 'success' : 'error',
        message: result.message,
        params: cleanParams,
        result: { ip: result.ip, previousIp: result.previousIp, updated: result.updated },
        durationMs: Date.now() - start,
    });

    return { statusCode: 200, body: result };
};
