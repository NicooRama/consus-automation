import { AutomationName, AutomationCredentialType } from '../automationsInfo/automationsInfo.interface';

export interface AutomationCredential {
    _id?: string;
    userId: string;
    name: string;
    automation: AutomationName;
    type: AutomationCredentialType;
    credentials: Record<string, any>;
}
