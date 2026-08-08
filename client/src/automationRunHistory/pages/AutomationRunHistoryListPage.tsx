import React from 'react';
import { Breadcrumb, Container, FlexContainer, List, Loader } from '@consus/react-ui';
import { useAutomationRuns } from '../automationRunHistory.hooks';
import { AutomationRunsTable } from '../components/AutomationRunsTable';

export const AutomationRunHistoryListPage = () => {
    const [runs, loading] = useAutomationRuns();

    return (
        <Container>
            <FlexContainer direction="column">
                <Breadcrumb items={[{ label: 'Home', link: '/' }]} title="Historial" />
                {loading ? (
                    <Loader />
                ) : runs.length === 0 ? (
                    <List items={[]} emptyMessage="No hay ejecuciones registradas" render={() => null} />
                ) : (
                    <AutomationRunsTable runs={runs} />
                )}
            </FlexContainer>
        </Container>
    );
};
