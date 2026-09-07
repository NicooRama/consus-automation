import axios from "axios";
import {config} from "./config";
import {getStoredToken} from "../authentication/authentication.storage";

// Debe coincidir con el prefijo donde el server monta la API (`baseUrl` en
// server/src/app.ts) y con el proxy de vite.config.ts. VITE_API solo hace falta
// para apuntar a otro host; sin ella, este default ya es el correcto tanto en
// dev como en el build que sirve el propio server.
const apiAxiosConfig: any = {
    baseURL: config.apiUrl || `/consus-automation/api`,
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
