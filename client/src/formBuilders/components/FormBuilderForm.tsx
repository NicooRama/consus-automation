import React from 'react';
import { Formik, Form } from 'formik';
import {
    FormSelect,
    FormInput,
    FormCheckbox,
    FormArrayCards,
    SubmitButton,
    FormContainer,
} from '@consus/react-forms';
import {
    AUTOMATION_OPTIONS,
    TYPE_OPTIONS,
    AutomationName,
    AutomationInfoType,
} from '../../automationsInfo/automationsInfo.interface';
import {
    FormBuilderPayload,
    FormBuilderField,
    FIELD_INPUT_TYPE_OPTIONS,
    FieldInputType,
} from '../formBuilders.interface';

interface Option<T> {
    value: T;
    label: string;
}

interface FieldFormValue {
    key: string;
    label: string;
    inputType: Option<FieldInputType>;
    required: boolean;
    placeholder: string;
}

interface FormValues {
    automation?: Option<AutomationName>;
    type?: Option<AutomationInfoType>;
    fields: FieldFormValue[];
}

export interface FormBuilderFormProps {
    initialValues: FormValues;
    onSubmit: (payload: FormBuilderPayload) => void | Promise<void>;
    saving?: boolean;
    submitLabel?: string;
}

const newField = (): FieldFormValue => ({
    key: '',
    label: '',
    inputType: FIELD_INPUT_TYPE_OPTIONS[0],
    required: false,
    placeholder: '',
});

const validate = (values: FormValues) => {
    const errors: Record<string, any> = {};
    if (!values.automation) errors.automation = 'Select an automation';
    if (!values.type) errors.type = 'Select a type';
    if (!values.fields || values.fields.length === 0) {
        errors.fields = 'Add at least one field';
    }
    return errors;
};

export const formBuilderToFormValues = (
    fb?: { automation?: AutomationName; type?: AutomationInfoType; fields?: FormBuilderField[] }
): FormValues => ({
    automation: AUTOMATION_OPTIONS.find((o) => o.value === fb?.automation),
    type: TYPE_OPTIONS.find((o) => o.value === fb?.type),
    fields: fb?.fields?.map((f) => ({
        key: f.key,
        label: f.label,
        inputType: FIELD_INPUT_TYPE_OPTIONS.find((o) => o.value === f.inputType) ?? FIELD_INPUT_TYPE_OPTIONS[0],
        required: f.required,
        placeholder: f.placeholder ?? '',
    })) ?? [],
});

export const FormBuilderForm = ({
    initialValues,
    onSubmit,
    saving = false,
    submitLabel = 'Save',
}: FormBuilderFormProps) => {
    return (
        <Formik
            initialValues={initialValues}
            validate={validate}
            enableReinitialize
            onSubmit={async (values) => {
                const fields: FormBuilderField[] = values.fields.map((f) => ({
                    key: f.key,
                    label: f.label,
                    inputType: f.inputType.value,
                    required: f.required,
                    ...(f.placeholder ? { placeholder: f.placeholder } : {}),
                }));
                await onSubmit({
                    automation: values.automation!.value,
                    type: values.type!.value,
                    fields,
                });
            }}
        >
            <Form>
                <FormContainer>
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
                        options={TYPE_OPTIONS}
                        placeholder="Select a type"
                        render={(option: Option<AutomationInfoType>) => option?.label}
                    />
                    <FormArrayCards
                        name="fields"
                        title="Fields"
                        newItemText="Add field"
                        newItemFn={newField}
                    >
                        {({ name }: { index: number; value: any; name: string }) => (
                            <>
                                <FormInput name={`${name}.key`} label="Key" />
                                <FormInput name={`${name}.label`} label="Label" />
                                <FormSelect
                                    name={`${name}.inputType`}
                                    label="Input Type"
                                    options={FIELD_INPUT_TYPE_OPTIONS}
                                    render={(option: Option<FieldInputType>) => option?.label}
                                />
                                <FormInput name={`${name}.placeholder`} label="Placeholder" />
                                <FormCheckbox name={`${name}.required`} label="Required" />
                            </>
                        )}
                    </FormArrayCards>
                    <SubmitButton disabled={saving}>{submitLabel}</SubmitButton>
                </FormContainer>
            </Form>
        </Formik>
    );
};
