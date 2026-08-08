import { AutomationName, AutomationInfoType } from '../automationsInfo/automationsInfo.interface';

export type AutomationRunStatus = 'success' | 'error';

export interface AutomationRun {
    _id: string;
    userId?: string;
    automation: AutomationName;
    type: AutomationInfoType;
    status: AutomationRunStatus;
    message?: string;
    params?: Record<string, any>;
    result?: Record<string, any>;
    credentialName?: string;
    durationMs?: number;
    createdAt: string;
    updatedAt?: string;
}
