import './index.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'react-router-dom';
import Modal from 'react-modal';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import App from './App';
import { history } from './shared/history';
import { lang } from './core/config';
import { basename } from './basename';
import {AuthProvider} from "./authentication/AuthProvider";

Modal.setAppElement('#root');
const domNode: any = document.getElementById('root');

i18n
    .use(Backend)
    .use(initReactI18next)
    .init({
        backend: {
            loadPath: `${basename}/locales/{{lng}}/{{ns}}.json`,
        },
        lng: lang,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
    });

const root = createRoot(domNode);

root.render(
    <Router history={history}>
        <AuthProvider>
            <App />
        </AuthProvider>
    </Router>
);
