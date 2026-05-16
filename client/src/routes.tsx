import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';
import { HomePage } from './home/HomePage';

export const Routes = () => {
    return (
        <Switch>
            <Route exact path="/" component={HomePage} />
            <Redirect to="/" />
        </Switch>
    );
};
