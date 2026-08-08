import { apiAxiosInstance } from '../core/axios';
import { FormBuilder, FormBuilderPayload } from './formBuilders.interface';

const BASE_URL = '/form-builders';

export const FormBuildersService = {
    all: async (): Promise<FormBuilder[]> => {
        const { data } = await apiAxiosInstance.get(BASE_URL);
        return data;
    },

    find: async (id: string): Promise<FormBuilder> => {
        const { data } = await apiAxiosInstance.get(`${BASE_URL}/${id}`);
        return data;
    },

    findByAutomationType: async (
        automation: string,
        type: string,
        category: string = 'params',
    ): Promise<FormBuilder | null> => {
        const { data } = await apiAxiosInstance.get(BASE_URL, {
            params: { automation, type, category },
        });
        return data;
    },

    create: async (payload: FormBuilderPayload): Promise<FormBuilder> => {
        const { data } = await apiAxiosInstance.post(BASE_URL, payload);
        return data;
    },

    update: async (id: string, payload: Partial<FormBuilderPayload>): Promise<FormBuilder> => {
        const { data } = await apiAxiosInstance.patch(`${BASE_URL}/${id}`, payload);
        return data;
    },

    remove: async (id: string): Promise<void> => {
        await apiAxiosInstance.delete(`${BASE_URL}/${id}`);
    },
};
