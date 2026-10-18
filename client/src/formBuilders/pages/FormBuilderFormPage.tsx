import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '@consus/react-ui';
import { FormBuilderForm, formBuilderToFormValues } from '../components/FormBuilderForm';
import { useFormBuilder, useSaveFormBuilder } from '../formBuilders.hooks';
import { FormBuilderPayload } from '../formBuilders.interface';
import { NotifierService } from '../../shared/notifier.service';
import { PageHeader } from '../../shared/components/PageHeader';
import { FormSkeleton } from '../../shared/components/FormSkeleton';

export const FormBuilderFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const [formBuilder, loading] = useFormBuilder(id);
    const { save, saving } = useSaveFormBuilder();

    const isEdit = !!id;

    if (isEdit && loading) {
        return (
            <PageContainer>
                <FormSkeleton />
            </PageContainer>
        );
    }

    const initialValues = formBuilderToFormValues(formBuilder);

    const onSubmit = async (payload: FormBuilderPayload) => {
        try {
            await save({ id, data: payload });
            NotifierService.showSuccess(isEdit ? 'Form builder updated' : 'Form builder created');
            navigate('/form-builders');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    // Sin Card alrededor: el formulario ya arma una grilla de tarjetas (una por campo)
    // y anidarlas en otra superficie las aplana.
    return (
        <PageContainer rhythm="none">
            <PageHeader
                title={isEdit ? 'Edit Form Builder' : 'New Form Builder'}
                back={{ to: '/form-builders', label: 'Form Builders' }}
            />
            <div className="pt-lg pb-x1">
                <FormBuilderForm
                    initialValues={initialValues}
                    onSubmit={onSubmit}
                    saving={saving}
                    submitLabel={isEdit ? 'Save changes' : 'Create'}
                />
            </div>
        </PageContainer>
    );
};
