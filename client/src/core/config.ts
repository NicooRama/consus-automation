export const lang = 'en';

export const config = {
    authenticationApiUrl: import.meta.env.VITE_AUTHENTICATION_API,
    apiUrl: import.meta.env.VITE_API,
    auth0: {
        domain: import.meta.env.VITE_AUTH0_DOMAIN,
        clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
    },
};
