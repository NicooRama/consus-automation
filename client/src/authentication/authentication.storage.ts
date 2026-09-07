import { AuthUser, Session } from './authentication.interface';

// Kept free of any other import: core/axios reads the token from here while the
// module graph is still loading, so this file must stay a leaf.

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = (): AuthUser | null => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as AuthUser;
    } catch {
        return null;
    }
};

export const getStoredSession = (): Session | null => {
    const token = getStoredToken();
    const user = getStoredUser();
    return token && user ? { token, user } : null;
};

export const storeSession = ({ token, user }: Session) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};
