export type AutomationName = 'velc' | 'arca';

export type AutomationInfoType = 'billing' | 'money_request';

export interface AutomationInfo {
    _id?: string;
    userId?: string;
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
    createdAt?: string;
    updatedAt?: string;
}

export interface AutomationInfoPayload {
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
}

export const AUTOMATION_OPTIONS: { value: AutomationName; label: string }[] = [
    { value: 'velc', label: 'VELC' },
    { value: 'arca', label: 'ARCA' },
];

export const TYPE_OPTIONS: { value: AutomationInfoType; label: string }[] = [
    { value: 'billing', label: 'Facturación' },
    { value: 'money_request', label: 'Solicitud de dinero' },
];

export const automationLabel = (value: AutomationName): string =>
    AUTOMATION_OPTIONS.find((o) => o.value === value)?.label ?? value;

export const typeLabel = (value: AutomationInfoType): string =>
    TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value;
