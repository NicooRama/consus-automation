import { Result } from '@consus/node-core';
import { logger } from '../../core/logger';
import {
    HostingerCredentials,
    HostingerZoneRecord,
    UpdateDnsRecordParams,
    UpdateDnsRecordResult,
} from './hostinger.interfaces';

const ACTION = 'HOSTINGER_DNS_UPDATE';

const HOSTINGER_DNS_API = 'https://developers.hostinger.com/api/dns/v1';

// Plain-text IPv4 echo services, tried in order so a single provider being down
// doesn't break the automation.
const PUBLIC_IP_PROVIDERS = [
    'https://api.ipify.org',
    'https://ifconfig.me/ip',
    'https://icanhazip.com',
];

export const DEFAULT_RECORD_NAME = '@';
export const DEFAULT_TTL = 3600;
const RECORD_TYPE = 'A';
const REQUEST_TIMEOUT_MS = 15_000;

const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

const info = (message: string, params: any = {}) => {
    logger.info(message, { action: ACTION, result: Result.IN_PROGRESS, ...params });
};

/**
 * Resolves the machine's current public IPv4 address.
 */
export const getPublicIp = async (): Promise<string> => {
    const errors: string[] = [];

    for (const provider of PUBLIC_IP_PROVIDERS) {
        try {
            const response = await fetch(provider, {
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });
            if (!response.ok) {
                errors.push(`${provider}: HTTP ${response.status}`);
                continue;
            }
            const ip = (await response.text()).trim();
            if (!IPV4_REGEX.test(ip)) {
                errors.push(`${provider}: unexpected response "${ip}"`);
                continue;
            }
            return ip;
        } catch (error: any) {
            errors.push(`${provider}: ${error?.message ?? error}`);
        }
    }

    throw new Error(`Could not resolve the public IP (${errors.join('; ')})`);
};

const hostingerRequest = async <T>(
    path: string,
    apiToken: string,
    init: RequestInit = {},
): Promise<T> => {
    const response = await fetch(`${HOSTINGER_DNS_API}${path}`, {
        ...init,
        headers: {
            Authorization: `Bearer ${apiToken}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...init.headers,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const body = await response.text();

    if (!response.ok) {
        throw new Error(`Hostinger API ${init.method ?? 'GET'} ${path} failed: ${response.status} ${body}`);
    }

    return body ? (JSON.parse(body) as T) : (undefined as T);
};

export const getZoneRecords = async (
    domain: string,
    apiToken: string,
): Promise<HostingerZoneRecord[]> => {
    const zone = await hostingerRequest<HostingerZoneRecord[]>(
        `/zones/${encodeURIComponent(domain)}`,
        apiToken,
    );
    return Array.isArray(zone) ? zone : [];
};

// Every value currently assigned to the name+type. A name can hold more than
// one A record, and all of them have to be considered before deciding the zone
// is already up to date.
const findRecordContents = (
    zone: HostingerZoneRecord[],
    name: string,
    type: string,
): string[] => {
    const entry = zone.find((record) => record.name === name && record.type === type);
    return (entry?.records ?? []).map((record) => record.content).filter(Boolean);
};

/**
 * Points an A record (the zone root '@' by default) at the current public IP.
 * Skips the write when the record already holds that IP, unless `force` is set.
 */
export const updateDnsRecord = async (
    params: UpdateDnsRecordParams,
    credentials: HostingerCredentials,
): Promise<UpdateDnsRecordResult> => {
    const { domain, force } = params;
    const recordName = params.recordName || DEFAULT_RECORD_NAME;
    const ttl = params.ttl || DEFAULT_TTL;

    info('Updating Hostinger DNS record', { params: { domain, recordName, ttl } });

    try {
        const ip = params.ip || (await getPublicIp());
        info('Public IP resolved', { params: { ip } });

        const zone = await getZoneRecords(domain, credentials.apiToken);
        const currentIps = findRecordContents(zone, recordName, RECORD_TYPE);
        const previousIp = currentIps[0] ?? null;

        // Only a record holding exactly this IP and nothing else is up to date:
        // while the name still resolves to other addresses it has to be rewritten.
        const isUpToDate = currentIps.length === 1 && currentIps[0] === ip;

        if (isUpToDate && !force) {
            logger.info('Hostinger DNS record already up to date', {
                action: ACTION,
                result: Result.SUCCESS,
                params: { domain, recordName, ip },
            });
            return { success: true, updated: false, ip, previousIp };
        }

        // `overwrite: true` replaces the values of the names sent in the payload
        // (the rest of the zone is untouched). With `false` the new IP would be
        // appended, leaving the record resolving to both the old and new IP.
        await hostingerRequest(`/zones/${encodeURIComponent(domain)}`, credentials.apiToken, {
            method: 'PUT',
            body: JSON.stringify({
                overwrite: true,
                zone: [
                    {
                        name: recordName,
                        type: RECORD_TYPE,
                        ttl,
                        records: [{ content: ip }],
                    },
                ],
            }),
        });

        logger.info('Hostinger DNS record updated', {
            action: ACTION,
            result: Result.SUCCESS,
            params: { domain, recordName, ip, previousIp },
        });

        return { success: true, updated: true, ip, previousIp };
    } catch (error: any) {
        logger.error('Error updating Hostinger DNS record', { action: ACTION, error, params });
        return { success: false, message: error?.message ?? String(error) };
    }
};
