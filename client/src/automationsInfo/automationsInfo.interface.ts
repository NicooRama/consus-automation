export type AutomationName = 'velc' | 'arca' | 'hostinger';

// Fine-grained automation types. `billing` was split into `add_billing`
// (create a bill, POST) and `query_billing` (query the year total, GET).
export type AutomationInfoType = 'add_billing' | 'query_billing' | 'money_request' | 'update_dns_record';

// Coarse credential grouping. A single credential (e.g. one ARCA login) serves
// every automation type within its group, so credentials are keyed by this
// coarser union rather than by the fine `AutomationInfoType`.
export type AutomationCredentialType = 'billing' | 'money_request' | 'dns';

export type HttpMethod = 'GET' | 'POST';

export interface AutomationInfo {
    _id?: string;
    userId?: string;
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
    credentialId?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface AutomationInfoPayload {
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
    credentialId?: string;
}

export const AUTOMATION_OPTIONS: { value: AutomationName; label: string }[] = [
    { value: 'velc', label: 'VELC' },
    { value: 'arca', label: 'ARCA' },
    { value: 'hostinger', label: 'Hostinger' },
];

export const TYPE_OPTIONS: { value: AutomationInfoType; label: string }[] = [
    { value: 'add_billing', label: 'Agregar facturación' },
    { value: 'query_billing', label: 'Consultar facturación' },
    { value: 'money_request', label: 'Solicitud de dinero' },
    { value: 'update_dns_record', label: 'Actualizar registro DNS' },
];

export const CREDENTIAL_TYPE_OPTIONS: { value: AutomationCredentialType; label: string }[] = [
    { value: 'billing', label: 'Facturación' },
    { value: 'money_request', label: 'Solicitud de dinero' },
    { value: 'dns', label: 'DNS' },
];

export const automationLabel = (value: AutomationName): string =>
    AUTOMATION_OPTIONS.find((o) => o.value === value)?.label ?? value;

export const typeLabel = (value: AutomationInfoType): string =>
    TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value;

export const credentialTypeLabel = (value: AutomationCredentialType): string =>
    CREDENTIAL_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value;

// Resolves a form-builder type, which may be a fine automation type (params) or
// a coarse credential type (credentials category).
export const formBuilderTypeLabel = (value: AutomationInfoType | AutomationCredentialType): string =>
    [...TYPE_OPTIONS, ...CREDENTIAL_TYPE_OPTIONS].find((o) => o.value === value)?.label ?? value;

// Maps a fine automation type to the coarse credential group it shares
// credentials with (both billing operations reuse the same login).
export const credentialGroup = (type: AutomationInfoType): AutomationCredentialType => {
    switch (type) {
        case 'add_billing':
        case 'query_billing':
            return 'billing';
        case 'money_request':
            return 'money_request';
        case 'update_dns_record':
            return 'dns';
    }
};

interface AutomationEndpoint {
    endpoint: string;
    method: HttpMethod;
}

// The single source of truth for which HTTP endpoint + verb each automation
// type maps to. This replaces the per-form-builder endpoint/method fields.
const AUTOMATION_ENDPOINTS: Record<string, Record<string, AutomationEndpoint>> = {
    velc: {
        money_request: { endpoint: '/velc/request', method: 'POST' },
    },
    arca: {
        add_billing: { endpoint: '/arca/billing', method: 'POST' },
        query_billing: { endpoint: '/arca/billing', method: 'GET' },
    },
    hostinger: {
        update_dns_record: { endpoint: '/hostinger/dns', method: 'POST' },
    },
};

export const getAutomationEndpoint = (
    automation: string,
    type: string,
): AutomationEndpoint | null =>
    AUTOMATION_ENDPOINTS[automation]?.[type] ?? null;
