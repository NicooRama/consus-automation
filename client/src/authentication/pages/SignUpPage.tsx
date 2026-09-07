import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { SignUpForm } from '../components/SignUpForm';
import { authenticationMessages } from '../authentication.messages';
import { useAuth } from '../authentication.hooks';
import { SignUpValues } from '../authentication.interface';
import { getAuthenticationError } from '../authentication.errors';

export const SignUpPage = () => {
    const navigate = useNavigate();
    const { signUp, isAuthenticated, isLoading } = useAuth();
    const [error, setError] = useState<string | null>(null);

    if (isLoading) {
        return <div />;
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const onSubmit = async ({ username, password }: SignUpValues) => {
        setError(null);
        try {
            await signUp({ username, password });
            navigate('/', { replace: true });
        } catch (e) {
            setError(getAuthenticationError(e, authenticationMessages.signUp.error));
        }
    };

    return <SignUpForm onSubmit={onSubmit} error={error} />;
};
