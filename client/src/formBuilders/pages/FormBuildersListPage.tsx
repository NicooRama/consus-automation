import React from 'react';
import { useHistory } from 'react-router-dom';
import { Button, Container, EntityListCard, List, Loader } from '@consus/react-ui';
import { useFormBuilders, useRemoveFormBuilder } from '../formBuilders.hooks';
import { FormBuilder } from '../formBuilders.interface';
import { automationLabel, typeLabel } from '../../automationsInfo/automationsInfo.interface';
import { NotifierService } from '../../shared/notifier.service';

export const FormBuildersListPage = () => {
    const history = useHistory();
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
            <h2>Form Builders</h2>
            <Button onClick={() => history.push('/form-builders/new')}>Add</Button>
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
                            <div
                                style={{ cursor: 'pointer' }}
                                onClick={() => history.push(`/form-builders/${item._id}/edit`)}
                            >
                                <strong>
                                    {automationLabel(item.automation)} — {typeLabel(item.type)}
                                </strong>
                                <div style={{ margin: '4px 0 0', color: '#666' }}>
                                    {item.fields.length} field{item.fields.length !== 1 ? 's' : ''}
                                </div>
                            </div>
                        </EntityListCard>
                    )}
                />
            )}
        </Container>
    );
};
