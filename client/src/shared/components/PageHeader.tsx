import React from 'react';
import { PageHeaderBar, PageHeaderRow, PageHeaderTitle } from '@consus/react-ui';
import { BackLink } from './BackLink';

interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    /** Listado al que vuelve la pantalla. Reemplaza al Breadcrumb de v4. */
    back?: { to: string; label: string };
    /** La acción principal de la pantalla, a la derecha del título. */
    action?: React.ReactNode;
}

/**
 * El encabezado de todas las pantallas: título, contexto y acción principal.
 * Va como primer hijo de un `PageContainer rhythm="none"`.
 */
export const PageHeader = ({ title, subtitle, back, action }: PageHeaderProps) => (
    <PageHeaderBar sticky="never">
        <PageHeaderRow align="end">
            <PageHeaderTitle
                title={title}
                subtitle={subtitle}
                eyebrow={back ? <BackLink to={back.to}>{back.label}</BackLink> : undefined}
            />
            {action}
        </PageHeaderRow>
    </PageHeaderBar>
);
