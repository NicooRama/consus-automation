export type AutomationName = 'velc' | 'arca' | 'hostinger';

// Fine-grained automation types. `billing` was split into `add_billing`
// (create a bill) and `query_billing` (query the year total).
export type AutomationInfoType = 'add_billing' | 'query_billing' | 'money_request' | 'update_dns_record';

// Coarse credential grouping: a single credential (e.g. one ARCA login) serves
// every automation type within its group.
export type AutomationCredentialType = 'billing' | 'money_request' | 'dns';

// A form builder is keyed by a fine automation type for runtime params, or by a
// coarse credential type for credential fields (category 'credentials').
export type FormBuilderType = AutomationInfoType | AutomationCredentialType;

export interface AutomationInfo {
    _id?: string;
    userId: string;
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
    credentialId?: string;
}
