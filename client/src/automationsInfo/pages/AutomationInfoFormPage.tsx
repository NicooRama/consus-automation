import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, Container, FlexContainer, Loader } from '@consus/react-ui';
import { AutomationInfoForm } from '../components/AutomationInfoForm';
import { useAutomationInfo, useSaveAutomationInfo } from '../automationsInfo.hooks';
import {
    AUTOMATION_OPTIONS,
    TYPE_OPTIONS,
    AutomationInfoPayload,
} from '../automationsInfo.interface';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { objectToFieldValues } from '../../formBuilders/formBuilders.mapper';
import { useAutomationCredentials } from '../../automationCredentials/automationCredentials.hooks';
import { NotifierService } from '../../shared/notifier.service';

export const AutomationInfoFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const [info, loading] = useAutomationInfo(id);
    const { save, saving } = useSaveAutomationInfo();
    const [formBuilder, fbLoading] = useFormBuilderByAutomationType(
        info?.automation,
        info?.type
    );
    const [credentials] = useAutomationCredentials();

    const isEdit = !!id;

    if (isEdit && (loading || fbLoading)) {
        return (
            <Container>
                <Loader />
            </Container>
        );
    }

    const matchedCredential = info?.credentialId
        ? credentials.find((c) => c._id === info.credentialId)
        : undefined;

    const initialValues = {
        automation: AUTOMATION_OPTIONS.find((o) => o.value === info?.automation),
        type: TYPE_OPTIONS.find((o) => o.value === info?.type),
        credential: matchedCredential ? { value: matchedCredential._id!, label: matchedCredential.name } : undefined,
        paramsText: info ? JSON.stringify(info.params ?? {}, null, 2) : '{}',
        ...objectToFieldValues(info?.params ?? {}, formBuilder?.fields),
    };

    const onSubmit = async (payload: AutomationInfoPayload) => {
        try {
            await save({ id, data: payload });
            NotifierService.showSuccess(isEdit ? 'Automation updated' : 'Automation created');
            navigate('/automations-info');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <FlexContainer direction='column'>
                <Breadcrumb items={[{ label: 'Home', link: '/' }, { label: 'Automatizaciones', link: '/automations-info' }]} title={isEdit ? 'Edit Automation' : 'New Automation'} />
                <AutomationInfoForm
                    initialValues={initialValues}
                    onSubmit={onSubmit}
                    saving={saving}
                    submitLabel={isEdit ? 'Save changes' : 'Create'}
                />
            </FlexContainer>
        </Container>
    );
};
