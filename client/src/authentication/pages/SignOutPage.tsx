import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../authentication.hooks';

export const SignOutPage = () => {
    const navigate = useNavigate();
    const { signOut } = useAuth();

    useEffect(() => {
        signOut();
        navigate('/ingresar', { replace: true });
    }, [signOut, navigate]);

    return <div />;
};
