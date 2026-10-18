import React, { useRef, useEffect } from 'react';
import { Formik, Form, useFormikContext } from 'formik';
import { FormSelect, FormInput, FormCheckbox, SubmitButton, FormContainer } from '@consus/react-forms';
import { Loader } from '@consus/react-ui';
import {
    AUTOMATION_OPTIONS,
    CREDENTIAL_TYPE_OPTIONS,
    AutomationName,
    AutomationCredentialType,
} from '../../automationsInfo/automationsInfo.interface';
import { FormBuilderField, FieldOption } from '../../formBuilders/formBuilders.interface';
import { fieldValuesToObject } from '../../formBuilders/formBuilders.mapper';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { getNestedValue } from '../../shared/objectPath';
import { AutomationCredentialPayload } from '../automationCredentials.interface';

interface Option<T> {
    value: T;
    label: string;
}

export interface CredentialFormValues {
    automation?: Option<AutomationName>;
    type?: Option<AutomationCredentialType>;
    [key: string]: any;
}

export interface AutomationCredentialFormProps {
    initialValues: CredentialFormValues;
    onSubmit: (payload: AutomationCredentialPayload) => void | Promise<void>;
    saving?: boolean;
    submitLabel?: string;
    isEdit?: boolean;
}

interface CredentialFieldsProps {
    fieldsRef: React.MutableRefObject<FormBuilderField[]>;
    isEdit?: boolean;
}

const CredentialFields = ({ fieldsRef, isEdit }: CredentialFieldsProps) => {
    const { values } = useFormikContext<CredentialFormValues>();
    const automation = values.automation?.value;
    const type = values.type?.value;
    const [formBuilder, loading] = useFormBuilderByAutomationType(automation, type, 'credentials');

    const fields = formBuilder?.fields ?? [];

    useEffect(() => {
        fieldsRef.current = fields;
    }, [fields, fieldsRef]);

    if (!automation || !type) return null;
    if (loading) return <Loader />;
    if (fields.length === 0) return null;

    return (
        <>
            {fields.map((field) =>
                field.inputType === 'options' && field.options ? (
                    <FormSelect
                        key={field.key}
                        name={field.key}
                        label={field.label}
                        options={field.options}
                        placeholder={field.placeholder}
                        render={(option: FieldOption) => option?.label}
                    />
                ) : field.inputType === 'boolean' ? (
                    <FormCheckbox
                        key={field.key}
                        name={field.key}
                        label={field.label}
                    />
                ) : (
                    <FormInput
                        key={field.key}
                        name={field.key}
                        label={field.label}
                        type={field.inputType as 'text' | 'password' | 'email'}
                        placeholder={
                            isEdit && field.inputType === 'password'
                                ? 'Leave blank to keep current'
                                : field.placeholder
                        }
                    />
                )
            )}
        </>
    );
};

export const AutomationCredentialForm = ({
    initialValues,
    onSubmit,
    saving = false,
    submitLabel = 'Save',
    isEdit = false,
}: AutomationCredentialFormProps) => {
    const fieldsRef = useRef<FormBuilderField[]>([]);

    const validate = (values: CredentialFormValues) => {
        const errors: Record<string, string> = {};
        if (!values.name) errors.name = 'Name is required';
        if (!values.automation) errors.automation = 'Select an automation';
        if (!values.type) errors.type = 'Select a type';

        const fields = fieldsRef.current;
        for (const field of fields) {
            // On edit, password fields aren't sent to the form; a blank one means
            // "keep the stored secret", so don't enforce required on them.
            if (isEdit && field.inputType === 'password') continue;
            if (field.required && !getNestedValue(values, field.key)) {
                errors[field.key] = `${field.label} is required`;
            }
        }

        return errors;
    };

    return (
        <Formik
            initialValues={initialValues}
            validate={validate}
            enableReinitialize
            onSubmit={async (values) => {
                const credentials = fieldValuesToObject(values, fieldsRef.current);
                await onSubmit({
                    name: values.name as string,
                    automation: values.automation!.value,
                    type: values.type!.value,
                    credentials,
                });
            }}
        >
            <Form>
                <FormContainer>
                    <FormInput name="name" label="Name" placeholder="e.g. My ARCA credentials" />
                    <FormSelect
                        name="automation"
                        label="Automation"
                        options={AUTOMATION_OPTIONS}
                        placeholder="Select an automation"
                        render={(option: Option<AutomationName>) => option?.label}
                    />
                    <FormSelect
                        name="type"
                        label="Type"
                        options={CREDENTIAL_TYPE_OPTIONS}
                        placeholder="Select a type"
                        render={(option: Option<AutomationCredentialType>) => option?.label}
                    />
                    <CredentialFields fieldsRef={fieldsRef} isEdit={isEdit} />
                    <div className="flex justify-end">
                        <SubmitButton intent="brand" disabled={saving}>{submitLabel}</SubmitButton>
                    </div>
                </FormContainer>
            </Form>
        </Formik>
    );
};
