export interface HostingerCredentials {
    apiToken: string;
}

export interface UpdateDnsRecordParams {
    domain: string;
    // Record to point at the public IP. Hostinger uses '@' for the zone root.
    recordName?: string;
    ttl?: number;
    // Explicit IP to set. When omitted the current public IP is detected.
    ip?: string;
    // Sends the update even when the record already holds the current IP.
    force?: boolean;
}

export interface UpdateDnsRecordResult {
    success: boolean;
    message?: string;
    ip?: string;
    previousIp?: string | null;
    // false when the record already pointed at the current IP (nothing sent).
    updated?: boolean;
}

// Shape of a name entry in a Hostinger DNS zone: one entry per name+type,
// holding every value assigned to it.
export interface HostingerZoneRecord {
    name: string;
    type: string;
    ttl: number;
    records: { content: string }[];
}
