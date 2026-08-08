import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';

// Guards protected routes: while Auth0 resolves the session nothing is rendered,
// and unauthenticated users are redirected to the sign-in page.
export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, isLoading } = useAuth0();

    if (isLoading) {
        return <div />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/ingresar" replace />;
    }

    return <>{children}</>;
};
