import React from 'react';
import { useHistory } from 'react-router-dom';
import { Button, Container, EntityListCard, List, Loader } from '@consus/react-ui';
import { useAutomationsInfo, useRemoveAutomationInfo } from '../automationsInfo.hooks';
import { AutomationInfo, automationLabel, typeLabel } from '../automationsInfo.interface';
import { NotifierService } from '../../shared/notifier.service';

export const AutomationsInfoListPage = () => {
    const history = useHistory();
    const [items, loading] = useAutomationsInfo();
    const { remove } = useRemoveAutomationInfo();

    const onRemove = async (item: AutomationInfo) => {
        if (!item._id) return;
        try {
            await remove(item._id);
            NotifierService.showSuccess('Automatización eliminada');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <h2>Automatizaciones</h2>
            <Button onClick={() => history.push('/automations-info/new')}>Agregar</Button>
            {loading ? (
                <Loader />
            ) : (
                <List
                    items={items}
                    emptyMessage="No hay automatizaciones configuradas"
                    render={(item: AutomationInfo) => (
                        <EntityListCard
                            confirmationRemoveMessage="¿Eliminar esta automatización?"
                            onClickRemove={() => onRemove(item)}
                        >
                            <div
                                style={{ cursor: 'pointer' }}
                                onClick={() => history.push(`/automations-info/${item._id}/edit`)}
                            >
                                <strong>
                                    {automationLabel(item.automation)} — {typeLabel(item.type)}
                                </strong>
                                <pre style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>
                                    {JSON.stringify(item.params)}
                                </pre>
                            </div>
                        </EntityListCard>
                    )}
                />
            )}
        </Container>
    );
};
