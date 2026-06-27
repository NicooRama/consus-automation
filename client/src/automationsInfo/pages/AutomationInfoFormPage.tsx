import React from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { Container, Loader } from '@consus/react-ui';
import { AutomationInfoForm, paramsToFormValues } from '../components/AutomationInfoForm';
import { useAutomationInfo, useSaveAutomationInfo } from '../automationsInfo.hooks';
import {
    AUTOMATION_OPTIONS,
    TYPE_OPTIONS,
    AutomationInfoPayload,
} from '../automationsInfo.interface';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { NotifierService } from '../../shared/notifier.service';

export const AutomationInfoFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const history = useHistory();
    const [info, loading] = useAutomationInfo(id);
    const { save, saving } = useSaveAutomationInfo();
    const [formBuilder, fbLoading] = useFormBuilderByAutomationType(
        info?.automation,
        info?.type
    );

    const isEdit = !!id;

    if (isEdit && (loading || fbLoading)) {
        return (
            <Container>
                <Loader />
            </Container>
        );
    }

    const initialValues = {
        automation: AUTOMATION_OPTIONS.find((o) => o.value === info?.automation),
        type: TYPE_OPTIONS.find((o) => o.value === info?.type),
        paramsText: info ? JSON.stringify(info.params ?? {}, null, 2) : '{}',
        ...paramsToFormValues(info?.params ?? {}, formBuilder?.fields),
    };

    const onSubmit = async (payload: AutomationInfoPayload) => {
        try {
            await save({ id, data: payload });
            NotifierService.showSuccess(isEdit ? 'Automation updated' : 'Automation created');
            history.push('/automations-info');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <h2>{isEdit ? 'Edit Automation' : 'New Automation'}</h2>
            <AutomationInfoForm
                initialValues={initialValues}
                onSubmit={onSubmit}
                saving={saving}
                submitLabel={isEdit ? 'Save changes' : 'Create'}
            />
        </Container>
    );
};
