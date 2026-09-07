import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { SignInForm } from '../components/SignInForm';
import { authenticationMessages } from '../authentication.messages';
import { useAuth } from '../authentication.hooks';
import { Credentials } from '../authentication.interface';
import { getAuthenticationError } from '../authentication.errors';

export const SignInPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { signIn, isAuthenticated, isLoading } = useAuth();
    const [error, setError] = useState<string | null>(null);

    // Where RequireAuth bounced the user from, so they land back where they were.
    const from = (location.state as { from?: string } | null)?.from;

    if (isLoading) {
        return <div />;
    }

    if (isAuthenticated) {
        return <Navigate to={from ?? '/'} replace />;
    }

    const onSubmit = async (values: Credentials) => {
        setError(null);
        try {
            await signIn(values);
            navigate(from ?? '/', { replace: true });
        } catch (e) {
            setError(getAuthenticationError(e, authenticationMessages.signIn.error));
        }
    };

    return <SignInForm onSubmit={onSubmit} error={error} />;
};
