import { useEffect } from 'react';
import { Route } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';

// Local reimplementation of the Auth0 pieces previously provided by
// @consus/react-modules, which is pinned to react-router-dom v5 and is therefore
// incompatible with @consus/react-ui v4 (react-router-dom v6). Behaviour mirrors
// the original module.

export const Auth0SignInPage = () => {
    const { loginWithRedirect, isAuthenticated } = useAuth0();
    useEffect(() => {
        if (isAuthenticated) {
            window.location.href = window.location.origin;
        }
        loginWithRedirect?.();
    }, [loginWithRedirect, isAuthenticated]);
    return <div />;
};

export const Auth0LogoutPage = () => {
    const { logout, isAuthenticated } = useAuth0();
    useEffect(() => {
        if (!isAuthenticated) {
            window.location.href = window.location.origin;
        }
        logout?.({ logoutParams: { returnTo: window.location.origin } });
    }, [logout]);
    return <div />;
};

export const useAuth0InitializeSession = (onAuthenticate: (token: string) => void) => {
    const { user, getAccessTokenSilently } = useAuth0();
    useEffect(() => {
        if (user) {
            getAccessTokenSilently().then(onAuthenticate);
        }
    }, [user, onAuthenticate]);
};

interface Auth0RoutesParams {
    signInPath?: string;
    logoutPath?: string;
}

export const auth0Routes = ({
    signInPath = '/ingresar',
    logoutPath = '/salir',
}: Auth0RoutesParams = {}) => [
    <Route key="auth0-sign-in" path={signInPath} element={<Auth0SignInPage />} />,
    <Route key="auth0-logout" path={logoutPath} element={<Auth0LogoutPage />} />,
];
