import { AutomationName } from '../automationsInfo/automationsInfo.interface';

export type AutomationRunStatus = 'success' | 'error';

export interface AutomationRun {
    _id?: string;
    userId: string;
    automation: AutomationName;
    type: string;
    status: AutomationRunStatus;
    message?: string;
    // Input params with password-type fields stripped (never store secrets here).
    params?: Record<string, any>;
    result?: Record<string, any>;
    credentialName?: string;
    durationMs?: number;
    createdAt?: string;
    updatedAt?: string;
}
