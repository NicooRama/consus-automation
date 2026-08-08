import { apiAxiosInstance } from '../core/axios';
import { AutomationRun } from './automationRunHistory.interface';

const baseUrl = '/automation-runs';

export const AutomationRunHistoryService = {
    all: async (): Promise<AutomationRun[]> => {
        const response = await apiAxiosInstance.get(baseUrl);
        return response.data;
    },
};
