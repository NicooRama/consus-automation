import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, Container, EntityListCard, FlexContainer, List, Loader, PlusButton, Text } from '@consus/react-ui';
import { useAutomationCredentials, useRemoveAutomationCredential } from '../automationCredentials.hooks';
import { AutomationCredential } from '../automationCredentials.interface';
import { automationLabel, credentialTypeLabel } from '../../automationsInfo/automationsInfo.interface';
import { useFormBuilders } from '../../formBuilders/formBuilders.hooks';
import { findFormBuilder } from '../../formBuilders/formBuilders.mapper';
import { FieldValueText } from '../../formBuilders/components/FieldValueText';
import { NotifierService } from '../../shared/notifier.service';

export const AutomationCredentialsListPage = () => {
    const navigate = useNavigate();
    const [items, loading] = useAutomationCredentials();
    const [formBuilders, fbLoading] = useFormBuilders();
    const { remove } = useRemoveAutomationCredential();

    const onRemove = async (item: AutomationCredential) => {
        if (!item._id) return;
        try {
            await remove(item._id);
            NotifierService.showSuccess('Credentials deleted');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <FlexContainer direction="column">
                <Breadcrumb items={[{ label: 'Home', link: '/' }]} title="Credenciales" />
                {loading || fbLoading ? (
                    <Loader />
                ) : (
                    <List
                        items={items}
                        emptyMessage="No hay credenciales configuradas"
                        render={(item: AutomationCredential) => {
                            const fb = findFormBuilder(formBuilders, item.automation, item.type, 'credentials');
                            const credentialFields = fb?.fields ?? [];
                            return (
                                <EntityListCard
                                    confirmationRemoveMessage="¿Seguro que deseas eliminar estas credenciales?"
                                    onClickRemove={() => onRemove(item)}
                                >
                                    <FlexContainer
                                        direction="column"
                                        gap="xxs"
                                        grow={1}
                                        onClick={() => navigate(`/automation-credentials/${item._id}/edit`)}
                                    >
                                        <Text size="md" weight="bold">
                                            {item.name} — {automationLabel(item.automation)} / {credentialTypeLabel(item.type)}
                                        </Text>
                                        <div style={{ margin: '4px 0 0' }}>
                                            {credentialFields.map((field) => (
                                                <FieldValueText key={field.key} field={field} source={item.credentials} />
                                            ))}
                                        </div>
                                    </FlexContainer>
                                </EntityListCard>
                            );
                        }}
                    />
                )}
                <FlexContainer justify="flex-end" style={{ width: '100%' }}>
                    <PlusButton onClick={() => navigate('/automation-credentials/new')}>Crear credenciales</PlusButton>
                </FlexContainer>
            </FlexContainer>
        </Container>
    );
};
