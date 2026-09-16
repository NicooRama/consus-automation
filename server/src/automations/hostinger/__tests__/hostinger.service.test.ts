import { runHostingerDnsUpdate } from '../hostinger.service';
import { updateDnsRecord } from '../hostinger.actions';
import { recordAutomationRun } from '../../../automationRuns/automationRuns.service';
import { findAutomationCredentialById } from '../../../automationCredentials/automationCredentials.service';

jest.mock('../hostinger.actions', () => ({ updateDnsRecord: jest.fn() }));
jest.mock('../../../automationRuns/automationRuns.service', () => ({ recordAutomationRun: jest.fn() }));
jest.mock('../../../automationCredentials/automationCredentials.service', () => ({
    findAutomationCredentialById: jest.fn(),
    findAutomationCredentials: jest.fn(),
}));
jest.mock('../../../core/secretFields', () => ({
    decryptSecretFields: jest.fn(async (data: any) => data),
}));

const updateMock = updateDnsRecord as jest.Mock;
const recordMock = recordAutomationRun as jest.Mock;
const credentialMock = findAutomationCredentialById as jest.Mock;

beforeEach(() => {
    jest.clearAllMocks();
    credentialMock.mockResolvedValue({ automation: 'hostinger', type: 'dns', credentials: { apiToken: 'token' } });
    updateMock.mockResolvedValue({ success: true, updated: false, ip: '1.2.3.4', previousIp: '1.2.3.4' });
});

describe('runHostingerDnsUpdate', () => {
    it('records the run in the history by default', async () => {
        await runHostingerDnsUpdate({ userId: 'user-1', credentialId: 'cred-1', params: { domain: 'example.com' } });

        expect(recordMock).toHaveBeenCalledTimes(1);
    });

    it('does not record the run when recordRun is false', async () => {
        const { body } = await runHostingerDnsUpdate({
            userId: 'user-1',
            credentialId: 'cred-1',
            params: { domain: 'example.com' },
            recordRun: false,
        });

        expect(body.success).toBe(true);
        expect(recordMock).not.toHaveBeenCalled();
    });

    it('does not record a failed run when recordRun is false', async () => {
        const { statusCode } = await runHostingerDnsUpdate({
            userId: 'user-1',
            credentialId: 'cred-1',
            params: {},
            recordRun: false,
        });

        expect(statusCode).toBe(400);
        expect(recordMock).not.toHaveBeenCalled();
    });
});
