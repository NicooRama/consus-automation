import React from 'react';
import { useHistory } from 'react-router-dom';
import { Button, Container, EntityListCard, FlexContainer, List, Loader, PlusButton, Text } from '@consus/react-ui';
import { useAutomationsInfo, useRemoveAutomationInfo } from '../automationsInfo.hooks';
import { AutomationInfo, automationLabel, typeLabel } from '../automationsInfo.interface';
import { useFormBuilders } from '../../formBuilders/formBuilders.hooks';
import { FormBuilder, FormBuilderField } from '../../formBuilders/formBuilders.interface';
import { NotifierService } from '../../shared/notifier.service';

const getNestedValue = (obj: Record<string, any>, path: string): any =>
    path.split('.').reduce((acc, key) => acc?.[key], obj);

const maskValue = (value: string): string =>
    value.length > 4 ? '•'.repeat(value.length - 4) + value.slice(-4) : '•'.repeat(value.length);

const renderFieldValue = (field: FormBuilderField, params: Record<string, any>) => {
    const raw = getNestedValue(params, field.key);
    if (raw == null || raw === '') return null;
    const display = field.inputType === 'password' ? maskValue(String(raw)) : String(raw);
    return (
        <FlexContainer key={field.key} direction='row' align='baseline' style={{ margin: '2px 0' }}>
            <Text color='fade' style={{ textTransform: 'uppercase' }} size='xxs'>{field.label}: </Text>
            <Text size='sm'>{display}</Text>
        </FlexContainer>
    );
};

const findFormBuilder = (
    formBuilders: FormBuilder[],
    automation: string,
    type: string
): FormBuilder | undefined =>
    formBuilders.find((fb) => fb.automation === automation && fb.type === type);

export const AutomationsInfoListPage = () => {
    const history = useHistory();
    const [items, loading] = useAutomationsInfo();
    const [formBuilders, fbLoading] = useFormBuilders();
    const { remove } = useRemoveAutomationInfo();

    const onRemove = async (item: AutomationInfo) => {
        if (!item._id) return;
        try {
            await remove(item._id);
            NotifierService.showSuccess('Automation deleted');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <FlexContainer direction='column'>
                <Text size='lg'>Automatizaciones</Text>
                {loading || fbLoading ? (
                <Loader />
            ) : (
                <List
                    items={items}
                    emptyMessage="No hay automatizaciones configuradas"
                    render={(item: AutomationInfo) => {
                        const fb = findFormBuilder(formBuilders, item.automation, item.type);
                        return (
                            <EntityListCard
                                confirmationRemoveMessage="¿Seguro que deseas eliminar esta automatización?"
                                onClickRemove={() => onRemove(item)}
                            >
                                <FlexContainer
                                    direction='column'
                                    gap='xxs'
                                    onClick={() => history.push(`/automations-info/${item._id}/edit`)}
                                >
                                    <Text size='md' weight='bold'>
                                        {automationLabel(item.automation)} — {typeLabel(item.type)}
                                    </Text>
                                    <div style={{ margin: '4px 0 0' }}>
                                        {fb?.fields.map((field) =>
                                            renderFieldValue(field, item.params)
                                        )}
                                    </div>
                                </FlexContainer>
                            </EntityListCard>
                        );
                    }}
                />
            )} 
            <FlexContainer justify='flex-end' expand>
                <PlusButton onClick={() => history.push('/automations-info/new')}>Crear automatizacion</PlusButton>
            </FlexContainer>
            </FlexContainer>
        </Container>
    );
};
