import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './authentication.hooks';

// Guards protected routes: while the stored session is being checked nothing is
// rendered, and unauthenticated users are redirected to the sign-in page.
export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <div />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/ingresar" state={{ from: location.pathname }} replace />;
    }

    return <>{children}</>;
};
