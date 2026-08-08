import {useCallback} from 'react';
import {icons, Sidebar, useActiveSidebarButton} from '@consus/react-ui';
import {useLocation} from 'react-router-dom';
import {useFetchRoles, useIsAdmin} from "../authentication/role/role.hooks";
import {setAuthorizationHeader} from "./axios";
import {useAuth0InitializeSession} from "../authentication/auth0/auth0";
import {useIsAuthenticationLoading, useLoggedIn} from "../authentication/authentication.hooks";

export const ConsusAutomationSidebar = () => {
    const {pathname} = useLocation();
    const [isAdmin] = useIsAdmin();
    const fetchRoles = useFetchRoles();

    const isLoggedIn = useLoggedIn();
    const isAuthenticationLoading = useIsAuthenticationLoading();

    const onAuthenticate = useCallback((token: string) => {
        setAuthorizationHeader(token);
        fetchRoles();
    }, [fetchRoles]);

    useAuth0InitializeSession(onAuthenticate);

    const sections: any[] = [
        {
            title: 'Automatizaciones',
            buttons: [
                {
                    id: 'automationsInfo',
                    to: '/automations-info',
                    label: 'Automatizaciones',
                    icon: icons.unorderedList,
                    mustLogged: true,
                    type: 'link',
                },
                {
                    id: 'automationCredentials',
                    to: '/automation-credentials',
                    label: 'Credenciales',
                    icon: icons.check,
                    mustLogged: true,
                    type: 'link',
                },
                {
                    id: 'automationRuns',
                    to: '/automation-runs',
                    label: 'Historial',
                    icon: icons.unorderedList,
                    mustLogged: true,
                    type: 'link',
                },
            ],
        },
    ];

    if (isAdmin) {
        sections.push({
            title: 'Configuration',
            buttons: [
                {
                    id: 'formBuilders',
                    to: '/form-builders',
                    label: 'Form Builders',
                    icon: icons.unorderedList,
                    mustLogged: true,
                    type: 'link',
                },
            ],
        });
    }

    const topButtons: any[] = isLoggedIn ? [
        {
            id: 'profile',
            label: 'Perfil',
            to: '/perfil',
            icon: icons.user,
            type: 'link',
        },
        {
            id: 'logout',
            label: 'Salir',
            to: '/salir',
            icon: icons.logout,
            type: 'link',
        },
    ] : [
        {
            id: 'signIn',
            label: 'Acceder',
            to: '/ingresar',
            icon: icons.user,
            type: 'link',
        },
    ]

    const buttons = sections.map((section) => section.buttons).reduce((accum, actual) => [...accum, ...actual], []);

    const homeButton = buttons.find(button => button.id === 'home');

    const active = useActiveSidebarButton(buttons);

    const getActive = () => pathname === "/" ? homeButton?.id : active;

    return (
        <Sidebar sections={sections}
                 active={getActive()}
                 isLoggedIn={isLoggedIn}
                 loading={isAuthenticationLoading}
                 data-testid={'sidebar'}
                 topButtons={topButtons}
        />
    )
}
