import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AutoGrid, Badge, Button, Card, CardSection, EmptyState, Heading, Overline, PageContainer, Text } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useFormBuilders, useRemoveFormBuilder } from '../formBuilders.hooks';
import { FormBuilder } from '../formBuilders.interface';
import { automationLabel, formBuilderTypeLabel } from '../../automationsInfo/automationsInfo.interface';
import { NotifierService } from '../../shared/notifier.service';
import { PageHeader } from '../../shared/components/PageHeader';
import { CardsSkeleton } from '../../shared/components/CardsSkeleton';
import { RemoveButton } from '../../shared/components/RemoveButton';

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

    const goToNew = () => navigate('/form-builders/new');

    return (
        <PageContainer rhythm="none">
            <PageHeader
                title="Form Builders"
                subtitle={loading ? undefined : `${items.length} configured`}
                action={
                    <Button intent="brand" size="sm" iconStart={<FontAwesomeIcon icon={faPlus} />} onClick={goToNew}>
                        Crear form builder
                    </Button>
                }
            />

            <div className="pt-lg pb-x1">
                {loading ? (
                    <CardsSkeleton />
                ) : items.length === 0 ? (
                    <EmptyState
                        title="No form builders configured"
                        action={<Button intent="brand" onClick={goToNew}>Crear form builder</Button>}
                    />
                ) : (
                    <AutoGrid minItemWidth={320}>
                        {items.map((item) => {
                            const editPath = `/form-builders/${item._id}/edit`;
                            return (
                                <Card key={item._id} as="article" padding="none" clip interactive className="h-full">
                                    <CardSection className="flex flex-col gap-sm">
                                        <Heading level={2} size="md">
                                            <Link to={editPath} className="text-inherit no-underline hover:underline">
                                                {automationLabel(item.automation)} — {formBuilderTypeLabel(item.type)}
                                            </Link>
                                        </Heading>
                                        <div className="flex flex-wrap gap-xs">
                                            <Badge intent="neutral" size="sm">{item.category ?? 'params'}</Badge>
                                        </div>
                                        <div className="flex flex-col gap-xs">
                                            {item.fields.map((field) => (
                                                <div key={field.key} className="flex items-baseline gap-sm">
                                                    <Overline tag="span" color="muted">{field.label}</Overline>
                                                    <Text tag="span" size="sm" color="muted">
                                                        ({field.inputType}{field.required ? ', required' : ''})
                                                    </Text>
                                                </div>
                                            ))}
                                        </div>
                                    </CardSection>
                                    <CardSection divider="top" pushToEnd spread>
                                        <RemoveButton
                                            message="Delete this form builder?"
                                            onRemove={() => onRemove(item)}
                                        />
                                        <Button variant="ghost" intent="neutral" size="sm" onClick={() => navigate(editPath)}>
                                            Editar
                                        </Button>
                                    </CardSection>
                                </Card>
                            );
                        })}
                    </AutoGrid>
                )}
            </div>
        </PageContainer>
    );
};
