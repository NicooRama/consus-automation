import {Auth0Provider} from "@auth0/auth0-react";
import {config} from "../core/config";
import {history} from "../shared/history";

const onRedirectCallback = (appState) => {
    console.log(appState.returnTo, window.location.pathname)
    history.replace(
        appState && appState.returnTo ? appState.returnTo : ''
    );
};

export const AuthProvider = ({children}: { children: React.ReactNode }) => {
    const auth0Config = {
        domain: config.auth0.domain,
        clientId: config.auth0.clientId,
        onRedirectCallback,
        authorizationParams: {
            redirect_uri: `${window.location.origin}`,
            audience: config.auth0.audience,
            scope: "openid profile email offline_access",
            cacheLocation: 'localstorage', // o 'sessionstorage'
            useRefreshTokens: true,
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
