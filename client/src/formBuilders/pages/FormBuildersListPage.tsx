import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, Container, EntityListCard, FlexContainer, List, Loader, PlusButton, Text } from '@consus/react-ui';
import { useFormBuilders, useRemoveFormBuilder } from '../formBuilders.hooks';
import { FormBuilder } from '../formBuilders.interface';
import { automationLabel, formBuilderTypeLabel } from '../../automationsInfo/automationsInfo.interface';
import { NotifierService } from '../../shared/notifier.service';

export const FormBuildersListPage = () => {
    const navigate = useNavigate();
    const [items, loading] = useFormBuilders();
    const { remove } = useRemoveFormBuilder();

    const onRemove = async (item: FormBuilder) => {
        if (!item._id) return;
        try {
            await remove(item._id);
            NotifierService.showSuccess('Form builder deleted');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <FlexContainer direction='column'>
                <Breadcrumb items={[{ label: 'Home', link: '/' }]} title="Form Builders" />
                {loading ? (
                    <Loader />
                ) : (
                    <List
                        items={items}
                        emptyMessage="No form builders configured"
                        render={(item: FormBuilder) => (
                            <EntityListCard
                                confirmationRemoveMessage="Delete this form builder?"
                                onClickRemove={() => onRemove(item)}
                            >
                                <FlexContainer
                                    direction='column'
                                    gap='xxs'
                                    onClick={() => navigate(`/form-builders/${item._id}/edit`)}
                                >
                                    <Text size='md' weight='bold'>
                                        {automationLabel(item.automation)} — {formBuilderTypeLabel(item.type)} ({item.category ?? 'params'})
                                    </Text>
                                    <div style={{ margin: '4px 0 0' }}>
                                        {item.fields.map((field) => (
                                            <FlexContainer key={field.key} direction='row' align='baseline' style={{ margin: '2px 0' }}>
                                                <Text color='fade' style={{ textTransform: 'uppercase' }} size='xxs'>{field.label}</Text>
                                                <Text size='sm' color='fade'>({field.inputType}{field.required ? ', required' : ''})</Text>
                                            </FlexContainer>
                                        ))}
                                    </div>
                                </FlexContainer>
                            </EntityListCard>
                        )}
                    />
                )}
                <FlexContainer justify='flex-end' style={{ width: '100%' }}>
                    <PlusButton onClick={() => navigate('/form-builders/new')}>Crear form builder</PlusButton>
                </FlexContainer>
            </FlexContainer>
        </Container>
    );
};
