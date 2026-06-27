import {Auth0Provider} from "@auth0/auth0-react";
import {config} from "../core/config";
import {history} from "../shared/history";

const onRedirectCallback = (appState) => {
    history.replace(
        appState && appState.returnTo ? appState.returnTo : window.location.pathname
    );
};

export const AuthProvider = ({children}: { children: React.ReactNode }) => {
    const auth0Config = {
        domain: config.auth0.domain,
        clientId: config.auth0.clientId,
        onRedirectCallback,
        cacheLocation: 'localstorage' as const, // persist tokens across reloads
        useRefreshTokens: true,
        authorizationParams: {
            redirect_uri: `${window.location.origin}/`,
            audience: config.auth0.audience,
            scope: "openid profile email offline_access",
        },
    }

    return (
        <Auth0Provider
            {...auth0Config}
        >
            {children}
        </Auth0Provider>
    );
};
