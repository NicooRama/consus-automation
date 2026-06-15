import {useAuth0} from "@auth0/auth0-react";

const userData = JSON.parse(localStorage.getItem('user') || '{}');

export const useUserData = () => {
    return userData;
}

export const useLoggedIn = () => {
    const { isAuthenticated, isLoading } = useAuth0();
    return isAuthenticated && !isLoading;
}

export const useIsAuthenticationLoading = () => {
    const { isLoading } = useAuth0();
    return isLoading;
}
