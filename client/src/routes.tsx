import React from 'react';
import { Switch, Route } from 'react-router-dom';
import { auth0Routes } from '@consus/react-modules';
import { HomePage } from './home/HomePage';

export const Routes = () => {
    return (
        <main>
            <Switch>
                <Route exact path="/" component={HomePage} />
                {[...auth0Routes()]}
                {/* Register your feature routes here */}
            </Switch>
        </main>
    );
};
