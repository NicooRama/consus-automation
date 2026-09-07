import { apiAxiosInstance } from '../core/axios';
import { AuthUser, Credentials, Session } from './authentication.interface';

export const AuthenticationService = {
    signIn: async (credentials: Credentials): Promise<Session> => {
        const response = await apiAxiosInstance.post('/auth/login', credentials);
        return response.data;
    },
    signUp: async (credentials: Credentials): Promise<Session> => {
        const response = await apiAxiosInstance.post('/auth/register', credentials);
        return response.data;
    },
    /** Confirms a stored token is still valid and returns who it belongs to. */
    me: async (): Promise<AuthUser> => {
        const response = await apiAxiosInstance.get('/auth/me');
        return response.data;
    },
};
