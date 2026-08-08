import {Auth0Provider} from "@auth0/auth0-react";
import {useNavigate} from "react-router-dom";
import {config} from "../core/config";

export const AuthProvider = ({children}: { children: React.ReactNode }) => {
    const navigate = useNavigate();

    const onRedirectCallback = (appState) => {
        navigate(appState?.returnTo || '/', {replace: true});
    };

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
