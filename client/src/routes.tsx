import React from 'react';
import { Routes as RouterRoutes, Route, Navigate } from 'react-router-dom';
import { SignInPage } from './authentication/pages/SignInPage';
import { SignUpPage } from './authentication/pages/SignUpPage';
import { SignOutPage } from './authentication/pages/SignOutPage';
import { RequireAuth } from './authentication/RequireAuth';
import { AutomationsInfoListPage } from './automationsInfo/pages/AutomationsInfoListPage';
import { AutomationInfoFormPage } from './automationsInfo/pages/AutomationInfoFormPage';
import { FormBuildersListPage } from './formBuilders/pages/FormBuildersListPage';
import { FormBuilderFormPage } from './formBuilders/pages/FormBuilderFormPage';
import { AutomationCredentialsListPage } from './automationCredentials/pages/AutomationCredentialsListPage';
import { AutomationCredentialFormPage } from './automationCredentials/pages/AutomationCredentialFormPage';
import { AutomationRunHistoryListPage } from './automationRunHistory/pages/AutomationRunHistoryListPage';

export const Routes = () => {
    return (
        // flex-1: el contenido ocupa todo el alto que deja el AppSidebar.
        <main className="flex flex-1 flex-col">
            <RouterRoutes>
                <Route path="/" element={<Navigate to="/automations-info" replace />} />
                <Route path="/automations-info" element={<RequireAuth><AutomationsInfoListPage /></RequireAuth>} />
                <Route path="/automations-info/new" element={<RequireAuth><AutomationInfoFormPage /></RequireAuth>} />
                <Route path="/automations-info/:id/edit" element={<RequireAuth><AutomationInfoFormPage /></RequireAuth>} />
                <Route path="/automation-credentials" element={<RequireAuth><AutomationCredentialsListPage /></RequireAuth>} />
                <Route path="/automation-credentials/new" element={<RequireAuth><AutomationCredentialFormPage /></RequireAuth>} />
                <Route path="/automation-credentials/:id/edit" element={<RequireAuth><AutomationCredentialFormPage /></RequireAuth>} />
                <Route path="/form-builders" element={<RequireAuth><FormBuildersListPage /></RequireAuth>} />
                <Route path="/form-builders/new" element={<RequireAuth><FormBuilderFormPage /></RequireAuth>} />
                <Route path="/form-builders/:id/edit" element={<RequireAuth><FormBuilderFormPage /></RequireAuth>} />
                <Route path="/automation-runs" element={<RequireAuth><AutomationRunHistoryListPage /></RequireAuth>} />
                <Route path="/ingresar" element={<SignInPage />} />
                <Route path="/registrarse" element={<SignUpPage />} />
                <Route path="/salir" element={<SignOutPage />} />
                {/* Register your feature routes here */}
            </RouterRoutes>
        </main>
    );
};
