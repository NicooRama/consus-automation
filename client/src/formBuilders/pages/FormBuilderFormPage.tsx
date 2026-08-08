import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, Container, Loader } from '@consus/react-ui';
import { FormBuilderForm, formBuilderToFormValues } from '../components/FormBuilderForm';
import { useFormBuilder, useSaveFormBuilder } from '../formBuilders.hooks';
import { FormBuilderPayload } from '../formBuilders.interface';
import { NotifierService } from '../../shared/notifier.service';

export const FormBuilderFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const [formBuilder, loading] = useFormBuilder(id);
    const { save, saving } = useSaveFormBuilder();

    const isEdit = !!id;

    if (isEdit && loading) {
        return (
            <Container>
                <Loader />
            </Container>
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

    return (
        <Container>
            <Breadcrumb items={[{ label: 'Home', link: '/' }, { label: 'Form Builders', link: '/form-builders' }]} title={isEdit ? 'Edit Form Builder' : 'New Form Builder'} />
            <FormBuilderForm
                initialValues={initialValues}
                onSubmit={onSubmit}
                saving={saving}
                submitLabel={isEdit ? 'Save changes' : 'Create'}
            />
        </Container>
    );
};
