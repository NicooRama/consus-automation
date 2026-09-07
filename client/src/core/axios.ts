import axios from "axios";
import {config} from "./config";
import {getStoredToken} from "../authentication/authentication.storage";

const apiAxiosConfig: any = {
    baseURL: config.apiUrl || `/api`,
}

export const apiAxiosInstance = axios.create(apiAxiosConfig);

export const setApiKey = (token: string) => {
    apiAxiosInstance.defaults.headers.common['x-api-key'] = token;
}

export const setAuthorizationHeader = (token: string) => {
    apiAxiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export const deleteAuthorizationHeader = () => {
    delete apiAxiosInstance.defaults.headers.common.Authorization;
};

// Restore the session token before anything gets a chance to call the API, so the
// first render of a reloaded page is already authenticated.
const storedToken = getStoredToken();
if (storedToken) {
    setAuthorizationHeader(storedToken);
}
