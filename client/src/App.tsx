import React from 'react';
import { ThemeProvider } from 'styled-components';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { ConsusGlobalStyles, SidebarProvider, toastContainerConfig, ErrorPage } from '@consus/react-ui';
import { ConsusFormGlobalStyles } from '@consus/react-forms';
import { theme } from './theme';
import { Routes } from './routes';
import { ConsusAutomationSidebar } from './core/ConsusAutomationSidebar';
import 'react-toastify/dist/ReactToastify.css';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: Infinity,
            refetchOnMount: true,
            refetchOnWindowFocus: false,
        },
    },
});

function App() {
    return (
        <ThemeProvider theme={theme}>
            <QueryClientProvider client={queryClient}>
                <SidebarProvider>
                    <ConsusAutomationSidebar />
                    <ToastContainer {...(toastContainerConfig as any)} />
                    <ConsusGlobalStyles />
                    <ConsusFormGlobalStyles />
                    {/*<ErrorBoundary*/}
                    {/*    FallbackComponent={ErrorPage}*/}
                    {/*    onReset={() => {*/}
                    {/*        // reset the state of your app so the error doesn't happen again*/}
                    {/*    }}*/}
                    {/*>*/}
                        <Routes />
                    {/*</ErrorBoundary>*/}
                </SidebarProvider>
            </QueryClientProvider>
        </ThemeProvider>
    );
}

export default App;
