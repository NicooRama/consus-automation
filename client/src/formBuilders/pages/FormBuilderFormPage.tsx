import React from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { Container, Loader } from '@consus/react-ui';
import { FormBuilderForm, formBuilderToFormValues } from '../components/FormBuilderForm';
import { useFormBuilder, useSaveFormBuilder } from '../formBuilders.hooks';
import { FormBuilderPayload } from '../formBuilders.interface';
import { NotifierService } from '../../shared/notifier.service';

export const FormBuilderFormPage = () => {
    const { id } = useParams<{ id?: string }>();
    const history = useHistory();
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
            history.push('/form-builders');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    return (
        <Container>
            <h2>{isEdit ? 'Edit Form Builder' : 'New Form Builder'}</h2>
            <FormBuilderForm
                initialValues={initialValues}
                onSubmit={onSubmit}
                saving={saving}
                submitLabel={isEdit ? 'Save changes' : 'Create'}
            />
        </Container>
    );
};
