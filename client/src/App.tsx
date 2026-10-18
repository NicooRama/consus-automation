import React from 'react';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { SidebarProvider, toastContainerConfig } from '@consus/react-ui';
import { Routes } from './routes';
import { ConsusAutomationSidebar } from './core/ConsusAutomationSidebar';
import { ErrorPage } from './shared/components/ErrorPage/ErrorPage';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: Infinity,
            refetchOnMount: true,
            refetchOnWindowFocus: false,
        },
    },
});

// v5 no usa ThemeProvider ni estilos globales en JS: los tokens y el CSS de
// react-ui / react-forms entran por src/index.css.
function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <ToastContainer {...(toastContainerConfig as any)} />
            <SidebarProvider>
                {/* AppSidebar envuelve al contenido: como hermano, quedaría debajo del aside sticky. */}
                <ConsusAutomationSidebar>
                    <ErrorBoundary FallbackComponent={ErrorPage}>
                        <Routes />
                    </ErrorBoundary>
                </ConsusAutomationSidebar>
            </SidebarProvider>
        </QueryClientProvider>
    );
}

export default App;
