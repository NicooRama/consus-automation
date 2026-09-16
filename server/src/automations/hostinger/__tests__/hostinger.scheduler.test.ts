import { runHostingerDnsCronTick, startHostingerDnsCron } from '../hostinger.scheduler';
import { runHostingerDnsUpdate } from '../hostinger.service';
import { findAutomationsInfoByType } from '../../../automationsInfo/automationsInfo.service';
import { config } from '../../../core/config';

jest.mock('../../../core/logger', () => ({
    logger: { info: jest.fn(), error: jest.fn() },
}));
jest.mock('../hostinger.service', () => ({
    ...jest.requireActual('../hostinger.service'),
    runHostingerDnsUpdate: jest.fn(),
}));
jest.mock('../../../automationsInfo/automationsInfo.service', () => ({
    findAutomationsInfoByType: jest.fn(),
}));
// No form builder lookup (and therefore no DB) during the tick.
jest.mock('../../../core/secretFields', () => ({
    decryptSecretFields: jest.fn(async (data: any) => data),
}));

const findMock = findAutomationsInfoByType as jest.Mock;
const runMock = runHostingerDnsUpdate as jest.Mock;

const automationInfo = (overrides: Record<string, any> = {}) => ({
    _id: 'info-1',
    userId: 'user-1',
    automation: 'hostinger',
    type: 'update_dns_record',
    credentialId: 'cred-1',
    params: { domain: 'example.com' },
    ...overrides,
});

beforeEach(() => {
    jest.clearAllMocks();
    runMock.mockResolvedValue({ statusCode: 200, body: { success: true, updated: true, ip: '1.2.3.4' } });
});

describe('runHostingerDnsCronTick', () => {
    it('runs every stored dns automation with its own params and credential', async () => {
        findMock.mockResolvedValue([
            automationInfo(),
            automationInfo({ _id: 'info-2', userId: 'user-2', credentialId: 'cred-2', params: { domain: 'other.com', ttl: 300 } }),
        ]);

        await runHostingerDnsCronTick();

        expect(findMock).toHaveBeenCalledWith('hostinger', 'update_dns_record');
        expect(runMock).toHaveBeenCalledTimes(2);
        expect(runMock).toHaveBeenNthCalledWith(1, {
            userId: 'user-1',
            credentialId: 'cred-1',
            params: { domain: 'example.com' },
            recordRun: false,
        });
        expect(runMock).toHaveBeenNthCalledWith(2, {
            userId: 'user-2',
            credentialId: 'cred-2',
            params: { domain: 'other.com', ttl: 300 },
            recordRun: false,
        });
    });

    it('does nothing when no dns automation is configured', async () => {
        findMock.mockResolvedValue([]);

        await runHostingerDnsCronTick();

        expect(runMock).not.toHaveBeenCalled();
    });

    it('keeps going when one automation fails', async () => {
        findMock.mockResolvedValue([automationInfo(), automationInfo({ _id: 'info-2' })]);
        runMock.mockRejectedValueOnce(new Error('credential blew up'));

        await expect(runHostingerDnsCronTick()).resolves.toBeUndefined();
        expect(runMock).toHaveBeenCalledTimes(2);
    });

    it('swallows a failure to read the automations', async () => {
        findMock.mockRejectedValue(new Error('mongo down'));

        await expect(runHostingerDnsCronTick()).resolves.toBeUndefined();
    });
});

describe('startHostingerDnsCron', () => {
    // The real config reads from the env cascade, so snapshot it instead of
    // assuming a default.
    const original = { ...config.hostinger };

    afterEach(async () => {
        const { default: cron } = await import('node-cron');
        for (const task of cron.getTasks().values()) await task.destroy();
        Object.assign(config.hostinger, original);
    });

    it('schedules the task on the configured expression', () => {
        config.hostinger.dnsCron = '*/30 * * * *';

        const task = startHostingerDnsCron();

        expect(task).not.toBeNull();
        expect(task!.getPattern()).toBe('*/30 * * * *');

        const [first, second] = task!.getNextRuns(2);
        expect([0, 30]).toContain(first.getMinutes());
        expect(second.getTime() - first.getTime()).toBe(30 * 60 * 1000);
    });

    it('does not schedule anything when disabled', () => {
        config.hostinger.dnsCronEnabled = false;

        expect(startHostingerDnsCron()).toBeNull();
    });

    it('does not schedule anything on an invalid expression', () => {
        config.hostinger.dnsCron = 'every half hour please';

        expect(startHostingerDnsCron()).toBeNull();
    });
});
