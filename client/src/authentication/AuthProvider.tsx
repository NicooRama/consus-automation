import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { deleteAuthorizationHeader, setAuthorizationHeader } from '../core/axios';
import { AuthenticationService } from './authentication.service';
import { clearSession, getStoredSession, storeSession } from './authentication.storage';
import { AuthUser, Credentials, Session } from './authentication.interface';

export interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    /** True while the stored token is being checked against the API on boot. */
    isLoading: boolean;
    signIn: (credentials: Credentials) => Promise<void>;
    signUp: (credentials: Credentials) => Promise<void>;
    signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    signIn: async () => undefined,
    signUp: async () => undefined,
    signOut: () => undefined,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    // The session is read synchronously so a reload never flashes the sign-in page;
    // the token is then revalidated against the API below.
    const [session, setSession] = useState<Session | null>(getStoredSession);
    const [isLoading, setIsLoading] = useState<boolean>(!!session);

    const startSession = useCallback((newSession: Session) => {
        storeSession(newSession);
        setAuthorizationHeader(newSession.token);
        setSession(newSession);
    }, []);

    const signOut = useCallback(() => {
        clearSession();
        deleteAuthorizationHeader();
        setSession(null);
    }, []);

    // Tokens expire (7 days) and can be revoked by wiping the user in Mongo: ask the
    // API who the stored one belongs to and drop the session when it no longer answers.
    useEffect(() => {
        if (!session) {
            setIsLoading(false);
            return;
        }
        let cancelled = false;
        AuthenticationService.me()
            .then((user) => {
                if (cancelled) return;
                setSession((current) => (current ? { ...current, user } : current));
            })
            .catch(() => {
                if (!cancelled) signOut();
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
        // Runs once on boot: later sessions come from signIn/signUp, already validated.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const signIn = useCallback(
        async (credentials: Credentials) => {
            startSession(await AuthenticationService.signIn(credentials));
        },
        [startSession]
    );

    const signUp = useCallback(
        async (credentials: Credentials) => {
            startSession(await AuthenticationService.signUp(credentials));
        },
        [startSession]
    );

    const value = useMemo<AuthContextValue>(
        () => ({
            user: session?.user ?? null,
            isAuthenticated: !!session,
            isLoading,
            signIn,
            signUp,
            signOut,
        }),
        [session, isLoading, signIn, signUp, signOut]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
