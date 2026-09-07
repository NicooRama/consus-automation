import { getPublicIp, updateDnsRecord } from '../hostinger.actions';
import { HostingerCredentials } from '../hostinger.interfaces';

jest.mock('../../../core/logger', () => ({
    logger: { info: jest.fn(), error: jest.fn() },
}));

const credentials: HostingerCredentials = { apiToken: 'test-token' };

const textResponse = (body: string, ok = true, status = 200) =>
    ({ ok, status, text: async () => body }) as Response;

const jsonResponse = (body: unknown, ok = true, status = 200) =>
    textResponse(JSON.stringify(body), ok, status);

const zoneWithRootA = (content: string) => [
    { name: '@', type: 'A', ttl: 3600, records: [{ content }] },
    { name: 'www', type: 'CNAME', ttl: 3600, records: [{ content: 'example.com' }] },
];

let fetchMock: jest.Mock;

beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
});

describe('getPublicIp', () => {
    it('returns the IP from the first provider that answers', async () => {
        fetchMock.mockResolvedValueOnce(textResponse('190.1.2.3\n'));

        await expect(getPublicIp()).resolves.toBe('190.1.2.3');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('falls back to the next provider when one fails or answers garbage', async () => {
        fetchMock
            .mockRejectedValueOnce(new Error('ECONNRESET'))
            .mockResolvedValueOnce(textResponse('<html>error</html>'))
            .mockResolvedValueOnce(textResponse('190.1.2.3'));

        await expect(getPublicIp()).resolves.toBe('190.1.2.3');
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('rejects when no provider returns a valid IP', async () => {
        fetchMock.mockResolvedValue(textResponse('nope', false, 500));

        await expect(getPublicIp()).rejects.toThrow(/Could not resolve the public IP/);
    });
});

describe('updateDnsRecord', () => {
    it('updates the "@" A record with the detected public IP', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse(zoneWithRootA('181.9.9.9')))
            .mockResolvedValueOnce(textResponse(''));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result).toEqual({
            success: true,
            updated: true,
            ip: '190.1.2.3',
            previousIp: '181.9.9.9',
        });

        const [url, init] = fetchMock.mock.calls[2];
        expect(url).toBe('https://developers.hostinger.com/api/dns/v1/zones/example.com');
        expect(init.method).toBe('PUT');
        expect(init.headers.Authorization).toBe('Bearer test-token');
        expect(JSON.parse(init.body)).toEqual({
            overwrite: true,
            zone: [{ name: '@', type: 'A', ttl: 3600, records: [{ content: '190.1.2.3' }] }],
        });
    });

    it('skips the update when the record already points at the current IP', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse(zoneWithRootA('190.1.2.3')));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result).toEqual({
            success: true,
            updated: false,
            ip: '190.1.2.3',
            previousIp: '190.1.2.3',
        });
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('does not touch the zone when the record already resolves only to the current IP', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse(zoneWithRootA('190.1.2.3')));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result.updated).toBe(false);
        // Only the IP lookup and the zone read — no PUT.
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false);
    });

    it('skips the update for an explicit IP that already matches, without hitting an IP provider', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(zoneWithRootA('5.5.5.5')));

        const result = await updateDnsRecord({ domain: 'example.com', ip: '5.5.5.5' }, credentials);

        expect(result).toEqual({ success: true, updated: false, ip: '5.5.5.5', previousIp: '5.5.5.5' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('still updates when the name resolves to the current IP plus stale ones', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse([
                { name: '@', type: 'A', ttl: 3600, records: [{ content: '190.1.2.3' }, { content: '181.9.9.9' }] },
            ]))
            .mockResolvedValueOnce(textResponse(''));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result.updated).toBe(true);
        // The PUT collapses the name down to the single current IP.
        expect(JSON.parse(fetchMock.mock.calls[2][1].body).zone[0].records).toEqual([{ content: '190.1.2.3' }]);
    });

    it('updates when the record exists for another name only', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse([
                { name: 'home', type: 'A', ttl: 3600, records: [{ content: '190.1.2.3' }] },
            ]))
            .mockResolvedValueOnce(textResponse(''));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result).toEqual({ success: true, updated: true, ip: '190.1.2.3', previousIp: null });
    });

    it('updates an unchanged record when force is set', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(jsonResponse(zoneWithRootA('190.1.2.3')))
            .mockResolvedValueOnce(textResponse(''));

        const result = await updateDnsRecord({ domain: 'example.com', force: true }, credentials);

        expect(result.updated).toBe(true);
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('honours an explicit IP, record name and ttl without detecting the public IP', async () => {
        fetchMock
            .mockResolvedValueOnce(jsonResponse(zoneWithRootA('181.9.9.9')))
            .mockResolvedValueOnce(textResponse(''));

        const result = await updateDnsRecord(
            { domain: 'example.com', recordName: 'home', ttl: 300, ip: '5.5.5.5' },
            credentials,
        );

        expect(result).toEqual({ success: true, updated: true, ip: '5.5.5.5', previousIp: null });
        expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
            overwrite: true,
            zone: [{ name: 'home', type: 'A', ttl: 300, records: [{ content: '5.5.5.5' }] }],
        });
    });

    it('returns a failed result when the Hostinger API rejects the request', async () => {
        fetchMock
            .mockResolvedValueOnce(textResponse('190.1.2.3'))
            .mockResolvedValueOnce(textResponse('{"message":"Unauthenticated"}', false, 401));

        const result = await updateDnsRecord({ domain: 'example.com' }, credentials);

        expect(result.success).toBe(false);
        expect(result.message).toMatch(/401/);
    });
});
