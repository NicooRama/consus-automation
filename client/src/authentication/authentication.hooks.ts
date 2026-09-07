import { useContext } from 'react';
import { AuthContext, AuthContextValue } from './AuthProvider';

export const useAuth = (): AuthContextValue => useContext(AuthContext);

export const useUserData = () => useAuth().user;

export const useLoggedIn = () => {
    const { isAuthenticated, isLoading } = useAuth();
    return isAuthenticated && !isLoading;
};

export const useIsAuthenticationLoading = () => useAuth().isLoading;
