import React, {useEffect, useMemo} from 'react';
import {AppSidebar, fontAwesomeToIcon, SidebarNavSection, useActiveSidebarButton} from '@consus/react-ui';
import {faClockRotateLeft, faKey, faRobot, faTableList} from '@fortawesome/free-solid-svg-icons';
import {useFetchRoles, useIsAdmin} from "../authentication/role/role.hooks";
import {useIsAuthenticationLoading, useLoggedIn, useUserData} from "../authentication/authentication.hooks";

export const ConsusAutomationSidebar = ({children}: React.PropsWithChildren) => {
    const [isAdmin] = useIsAdmin();
    const fetchRoles = useFetchRoles();
    const user = useUserData();

    const isLoggedIn = useLoggedIn();
    const isAuthenticationLoading = useIsAuthenticationLoading();

    // The role query resolves to undefined while signed out and never refetches
    // (staleTime: Infinity), so pull it again as soon as a session exists.
    useEffect(() => {
        if (isLoggedIn) {
            fetchRoles();
        }
    }, [isLoggedIn, fetchRoles]);

    // AppSidebar no filtra por sesión (el `mustLogged` de v4 ya no existe): sin
    // sesión el menú queda vacío y solo se ve el acceso a "Ingresar".
    const sections: SidebarNavSection[] = useMemo(() => isLoggedIn ? [
        {
            id: 'automations',
            title: 'Automatizaciones',
            items: [
                {
                    id: 'automationsInfo',
                    to: '/automations-info',
                    label: 'Automatizaciones',
                    icon: fontAwesomeToIcon(faRobot),
                },
                {
                    id: 'automationCredentials',
                    to: '/automation-credentials',
                    label: 'Credenciales',
                    icon: fontAwesomeToIcon(faKey),
                },
                {
                    id: 'automationRuns',
                    to: '/automation-runs',
                    label: 'Historial',
                    icon: fontAwesomeToIcon(faClockRotateLeft),
                },
            ],
        },
        ...(isAdmin ? [{
            id: 'configuration',
            title: 'Configuration',
            items: [
                {
                    id: 'formBuilders',
                    to: '/form-builders',
                    label: 'Form Builders',
                    icon: fontAwesomeToIcon(faTableList),
                },
            ],
        }] : []),
    ] : [], [isLoggedIn, isAdmin]);

    const active = useActiveSidebarButton(sections.flatMap(section => section.items));

    const account = isLoggedIn && user ? {name: user.username} : undefined;

    return (
        <AppSidebar sections={sections}
                    active={active}
                    searchable={false}
                    brand={{name: 'Consus Automation', to: '/'}}
                    account={account}
                    loadingAccount={isAuthenticationLoading}
                    signInTo={'/ingresar'}
                    signOutTo={'/salir'}>
            {children}
        </AppSidebar>
    );
}
