import { apiAxiosInstance } from "../core/axios";
import { AutomationInfo, AutomationInfoPayload, HttpMethod } from "./automationsInfo.interface";

const baseUrl = '/automations-info';

export const AutomationsInfoService = {
    all: async (): Promise<AutomationInfo[]> => {
        const response = await apiAxiosInstance.get(baseUrl);
        return response.data;
    },
    find: async (id: string): Promise<AutomationInfo> => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}`);
        return response.data;
    },
    create: async (data: AutomationInfoPayload): Promise<AutomationInfo> => {
        const response = await apiAxiosInstance.post(baseUrl, data);
        return response.data;
    },
    update: async (id: string, data: AutomationInfoPayload): Promise<AutomationInfo> => {
        const response = await apiAxiosInstance.patch(`${baseUrl}/${id}`, data);
        return response.data;
    },
    remove: async (id: string): Promise<{ success: boolean }> => {
        const response = await apiAxiosInstance.delete(`${baseUrl}/${id}`);
        return response.data;
    },

    runAutomation: async (
        endpoint: string,
        method: HttpMethod,
        params: Record<string, any>
    ): Promise<any> => {
        const response = method === 'GET'
            ? await apiAxiosInstance.get(endpoint, { params })
            : await apiAxiosInstance.post(endpoint, params);
        return response.data;
    },
};
