import { apiAxiosInstance } from '../core/axios';
import { AutomationCredential, AutomationCredentialPayload } from './automationCredentials.interface';

const baseUrl = '/automation-credentials';

export const AutomationCredentialsService = {
    all: async (): Promise<AutomationCredential[]> => {
        const response = await apiAxiosInstance.get(baseUrl);
        return response.data;
    },
    find: async (id: string): Promise<AutomationCredential> => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}`);
        return response.data;
    },
    create: async (data: AutomationCredentialPayload): Promise<AutomationCredential> => {
        const response = await apiAxiosInstance.post(baseUrl, data);
        return response.data;
    },
    update: async (id: string, data: AutomationCredentialPayload): Promise<AutomationCredential> => {
        const response = await apiAxiosInstance.patch(`${baseUrl}/${id}`, data);
        return response.data;
    },
    remove: async (id: string): Promise<{ success: boolean }> => {
        const response = await apiAxiosInstance.delete(`${baseUrl}/${id}`);
        return response.data;
    },
};
