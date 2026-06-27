import React from 'react';
import { Switch, Route } from 'react-router-dom';
import { auth0Routes } from '@consus/react-modules';
import { HomePage } from './home/HomePage';
import { AutomationsInfoListPage } from './automationsInfo/pages/AutomationsInfoListPage';
import { AutomationInfoFormPage } from './automationsInfo/pages/AutomationInfoFormPage';
import { FormBuildersListPage } from './formBuilders/pages/FormBuildersListPage';
import { FormBuilderFormPage } from './formBuilders/pages/FormBuilderFormPage';

export const Routes = () => {
    return (
        <main>
            <Switch>
                <Route exact path="/" component={HomePage} />
                <Route exact path="/automations-info" component={AutomationsInfoListPage} />
                <Route exact path="/automations-info/new" component={AutomationInfoFormPage} />
                <Route exact path="/automations-info/:id/edit" component={AutomationInfoFormPage} />
                <Route exact path="/form-builders" component={FormBuildersListPage} />
                <Route exact path="/form-builders/new" component={FormBuilderFormPage} />
                <Route exact path="/form-builders/:id/edit" component={FormBuilderFormPage} />
                {[...auth0Routes()]}
                {/* Register your feature routes here */}
            </Switch>
        </main>
    );
};
