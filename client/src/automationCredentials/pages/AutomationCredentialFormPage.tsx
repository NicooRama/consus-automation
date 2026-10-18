import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, PageContainer } from '@consus/react-ui';
import { AutomationCredentialForm } from '../components/AutomationCredentialForm';
import { useAutomationCredential, useSaveAutomationCredential } from '../automationCredentials.hooks';
import { AutomationCredentialPayload } from '../automationCredentials.interface';
import { AUTOMATION_OPTIONS, CREDENTIAL_TYPE_OPTIONS } from '../../automationsInfo/automationsInfo.interface';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { objectToFieldValues } from '../../formBuilders/formBuilders.mapper';
import { NotifierService } from '../../shared/notifier.service';
import { PageHeader } from '../../shared/components/PageHeader';
import { FormSkeleton } from '../../shared/components/FormSkeleton';

export const AutomationCredentialFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const [credential, loading] = useAutomationCredential(id);
    const { save, saving } = useSaveAutomationCredential();
    const [formBuilder, fbLoading] = useFormBuilderByAutomationType(
        credential?.automation,
        credential?.type,
        'credentials',
    );

    const isEdit = !!id;

    if (isEdit && (loading || fbLoading)) {
        return (
            <PageContainer>
                <FormSkeleton />
            </PageContainer>
        );
    }

    const credentialFields = formBuilder?.fields ?? [];

    const initialValues = {
        name: credential?.name ?? '',
        automation: AUTOMATION_OPTIONS.find((o) => o.value === credential?.automation),
        type: CREDENTIAL_TYPE_OPTIONS.find((o) => o.value === credential?.type),
        ...objectToFieldValues(credential?.credentials ?? {}, credentialFields),
    };

    const onSubmit = async (payload: AutomationCredentialPayload) => {
        try {
            await save({ id, data: payload });
            NotifierService.showSuccess(isEdit ? 'Credentials updated' : 'Credentials created');
            navigate('/automation-credentials');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <PageContainer rhythm="none">
            <PageHeader
                title={isEdit ? 'Edit Credentials' : 'New Credentials'}
                back={{ to: '/automation-credentials', label: 'Credenciales' }}
            />
            <div className="pt-lg pb-x1">
                <Card className="w-full max-w-[720px] mx-auto">
                    <AutomationCredentialForm
                        initialValues={initialValues}
                        onSubmit={onSubmit}
                        saving={saving}
                        submitLabel={isEdit ? 'Save changes' : 'Create'}
                        isEdit={isEdit}
                    />
                </Card>
            </div>
        </PageContainer>
    );
};
