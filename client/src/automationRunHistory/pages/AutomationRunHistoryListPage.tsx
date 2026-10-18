import React from 'react';
import { EmptyState, PageContainer, SkeletonSquare } from '@consus/react-ui';
import { useAutomationRuns } from '../automationRunHistory.hooks';
import { AutomationRunsTable } from '../components/AutomationRunsTable';
import { PageHeader } from '../../shared/components/PageHeader';

export const AutomationRunHistoryListPage = () => {
    const [runs, loading] = useAutomationRuns();

    return (
        <PageContainer rhythm="none">
            <PageHeader
                title="Historial"
                subtitle={loading ? undefined : `${runs.length} ejecucion${runs.length === 1 ? '' : 'es'}`}
            />
            <div className="pt-lg pb-x1">
                {loading ? (
                    <SkeletonSquare width="100%" height={420} />
                ) : runs.length === 0 ? (
                    <EmptyState
                        variant="plain"
                        title="No hay ejecuciones registradas"
                        description="Cada vez que se ejecuta una automatización queda registrada acá."
                    />
                ) : (
                    <AutomationRunsTable runs={runs} />
                )}
            </div>
        </PageContainer>
    );
};
