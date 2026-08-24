/**
 * Copiados de server/src/**\/*.interface.ts: la API devuelve los documentos de
 * Mongo tal cual, asi que estas son las formas reales que llegan.
 */

export type AutomationName = 'velc' | 'arca' | 'hostinger';

export type AutomationInfoType = 'add_billing' | 'query_billing' | 'money_request' | 'update_dns_record';

export type AutomationCredentialType = 'billing' | 'money_request' | 'dns';

export type FormBuilderType = AutomationInfoType | AutomationCredentialType;

export interface AutomationInfo {
    _id?: string;
    userId: string;
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, unknown>;
    credentialId?: string;
}

export type AutomationRunStatus = 'success' | 'error';

export interface AutomationRun {
    _id?: string;
    userId: string;
    automation: AutomationName;
    type: string;
    status: AutomationRunStatus;
    message?: string;
    params?: Record<string, unknown>;
    result?: Record<string, unknown>;
    credentialName?: string;
    durationMs?: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface AutomationCredential {
    _id?: string;
    userId: string;
    name: string;
    automation: AutomationName;
    type: AutomationCredentialType;
    // Ojo: el listado de la API devuelve este objeto con los campos password
    // encriptados pero el resto en claro. El service lo descarta antes de que
    // llegue a una tool.
    credentials?: Record<string, unknown>;
}

export type FieldInputType = 'text' | 'password' | 'number' | 'email' | 'options' | 'boolean';

export interface FieldOption {
    value: string;
    label: string;
}

export type FormBuilderCategory = 'params' | 'credentials';

export interface FormBuilderField {
    key: string;
    label: string;
    inputType: FieldInputType;
    required: boolean;
    placeholder?: string;
    runtime?: boolean;
    options?: FieldOption[];
}

export interface FormBuilder {
    _id?: string;
    automation: AutomationName;
    type: FormBuilderType;
    category: FormBuilderCategory;
    fields: FormBuilderField[];
}

export type ReceiveType =
    | 'payo_usd'
    | 'usdt'
    | 'wise'
    | 'international_transfer'
    | 'cash_usd'
    | 'cash_eur'
    | 'cash_ars'
    | 'cash_reals'
    | 'transfer_ars';

export interface CreateVelcRequestParams {
    receiveAmount: number;
    receiveType: ReceiveType;
    name: string;
    mail: string;
    phone: string;
    time: string;
    submit: boolean;
}

export interface CreateVelcRequestResult {
    success: boolean;
    message?: string;
    confirmationUrl?: string;
}

export interface CreateArcaBillingParams {
    amount: number;
    submit: boolean;
    credentialId?: string;
}

export interface CreateArcaBillingResult {
    success: boolean;
    message?: string;
}

export interface QueryArcaBillingResult {
    amount: number;
}

export interface UpdateDnsRecordParams {
    domain?: string;
    recordName?: string;
    ttl?: number;
    ip?: string;
    force?: boolean;
    credentialId?: string;
}

export interface UpdateDnsRecordResult {
    success: boolean;
    message?: string;
    ip?: string;
    previousIp?: string | null;
    updated?: boolean;
}
