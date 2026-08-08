import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, Container, Loader } from '@consus/react-ui';
import { AutomationCredentialForm } from '../components/AutomationCredentialForm';
import { useAutomationCredential, useSaveAutomationCredential } from '../automationCredentials.hooks';
import { AutomationCredentialPayload } from '../automationCredentials.interface';
import { AUTOMATION_OPTIONS, CREDENTIAL_TYPE_OPTIONS } from '../../automationsInfo/automationsInfo.interface';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { objectToFieldValues } from '../../formBuilders/formBuilders.mapper';
import { NotifierService } from '../../shared/notifier.service';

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
            <Container>
                <Loader />
            </Container>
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
        <Container>
            <Breadcrumb items={[{ label: 'Home', link: '/' }, { label: 'Credenciales', link: '/automation-credentials' }]} title={isEdit ? 'Edit Credentials' : 'New Credentials'} />
            <AutomationCredentialForm
                initialValues={initialValues}
                onSubmit={onSubmit}
                saving={saving}
                submitLabel={isEdit ? 'Save changes' : 'Create'}
                isEdit={isEdit}
            />
        </Container>
    );
};
