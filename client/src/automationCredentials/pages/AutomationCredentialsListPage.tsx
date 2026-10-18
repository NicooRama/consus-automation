import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AutoGrid, Badge, Button, Card, CardSection, EmptyState, Heading, PageContainer } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useAutomationCredentials, useRemoveAutomationCredential } from '../automationCredentials.hooks';
import { AutomationCredential } from '../automationCredentials.interface';
import { automationLabel, credentialTypeLabel } from '../../automationsInfo/automationsInfo.interface';
import { useFormBuilders } from '../../formBuilders/formBuilders.hooks';
import { findFormBuilder } from '../../formBuilders/formBuilders.mapper';
import { FieldValueText } from '../../formBuilders/components/FieldValueText';
import { NotifierService } from '../../shared/notifier.service';
import { PageHeader } from '../../shared/components/PageHeader';
import { CardsSkeleton } from '../../shared/components/CardsSkeleton';
import { RemoveButton } from '../../shared/components/RemoveButton';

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

    const goToNew = () => navigate('/automation-credentials/new');

    return (
        <PageContainer rhythm="none">
            <PageHeader
                title="Credenciales"
                subtitle={loading ? undefined : `${items.length} guardada${items.length === 1 ? '' : 's'}`}
                action={
                    <Button intent="brand" size="sm" iconStart={<FontAwesomeIcon icon={faPlus} />} onClick={goToNew}>
                        Crear credenciales
                    </Button>
                }
            />

            <div className="pt-lg pb-x1">
                {loading || fbLoading ? (
                    <CardsSkeleton />
                ) : items.length === 0 ? (
                    <EmptyState
                        title="No hay credenciales configuradas"
                        description="Las automatizaciones que inician sesión en un servicio las necesitan."
                        action={<Button intent="brand" onClick={goToNew}>Crear credenciales</Button>}
                    />
                ) : (
                    <AutoGrid minItemWidth={320}>
                        {items.map((item) => {
                            const fb = findFormBuilder(formBuilders, item.automation, item.type, 'credentials');
                            const credentialFields = fb?.fields ?? [];
                            const editPath = `/automation-credentials/${item._id}/edit`;
                            return (
                                <Card key={item._id} as="article" padding="none" clip interactive className="h-full">
                                    <CardSection className="flex flex-col gap-sm">
                                        <Heading level={2} size="md">
                                            <Link to={editPath} className="text-inherit no-underline hover:underline">
                                                {item.name}
                                            </Link>
                                        </Heading>
                                        <div className="flex flex-wrap gap-xs">
                                            <Badge intent="brand" size="sm">{automationLabel(item.automation)}</Badge>
                                            <Badge intent="neutral" size="sm">{credentialTypeLabel(item.type)}</Badge>
                                        </div>
                                        {credentialFields.length > 0 && (
                                            <div className="flex flex-col gap-xs">
                                                {credentialFields.map((field) => (
                                                    <FieldValueText key={field.key} field={field} source={item.credentials} />
                                                ))}
                                            </div>
                                        )}
                                    </CardSection>
                                    <CardSection divider="top" pushToEnd spread>
                                        <RemoveButton
                                            message="¿Seguro que deseas eliminar estas credenciales?"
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
