export type AutomationName = 'velc' | 'arca';

export type AutomationInfoType = 'billing' | 'money_request';

export interface AutomationInfo {
    _id?: string;
    userId: string;
    automation: AutomationName;
    type: AutomationInfoType;
    params: Record<string, any>;
}
