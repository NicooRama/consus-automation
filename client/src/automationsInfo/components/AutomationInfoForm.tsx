import React, { useRef, useEffect } from 'react';
import { Formik, Form, useFormikContext } from 'formik';
import { FormSelect, FormInput, FormTextArea, SubmitButton, FormContainer } from '@consus/react-forms';
import { Loader } from '@consus/react-ui';
import {
    AUTOMATION_OPTIONS,
    TYPE_OPTIONS,
    AutomationInfoPayload,
    AutomationName,
    AutomationInfoType,
} from '../automationsInfo.interface';
import { FormBuilderField } from '../../formBuilders/formBuilders.interface';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';

interface Option<T> {
    value: T;
    label: string;
}

export interface FormValues {
    automation?: Option<AutomationName>;
    type?: Option<AutomationInfoType>;
    paramsText: string;
    [key: string]: any;
}

export interface AutomationInfoFormProps {
    initialValues: FormValues;
    onSubmit: (payload: AutomationInfoPayload) => void | Promise<void>;
    saving?: boolean;
    submitLabel?: string;
}

const getNestedValue = (obj: Record<string, any>, path: string): any => {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
};

const setNestedValue = (obj: Record<string, any>, path: string, value: any): void => {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]] || typeof current[keys[i]] !== 'object') {
            current[keys[i]] = {};
        }
        current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
};

export const paramsToFormValues = (
    params: Record<string, any>,
    fields?: FormBuilderField[],
): Record<string, string> => {
    if (!fields?.length) return {};
    const values: Record<string, string> = {};
    for (const field of fields) {
        values[field.key] = getNestedValue(params, field.key) ?? '';
    }
    return values;
};

export const formValuesToParams = (
    values: FormValues,
    fields?: FormBuilderField[],
): Record<string, any> => {
    if (!fields?.length) {
        try {
            const parsed = JSON.parse(values.paramsText);
            if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
                return parsed;
            }
        } catch { /* fallback */ }
        return {};
    }

    const params: Record<string, any> = {};
    for (const field of fields) {
        setNestedValue(params, field.key, values[field.key] ?? '');
    }
    return params;
};

interface ParamFieldsProps {
    fieldsRef: React.MutableRefObject<FormBuilderField[]>;
}

const ParamFields = ({ fieldsRef }: ParamFieldsProps) => {
    const { values } = useFormikContext<FormValues>();
    const automation = values.automation?.value;
    const type = values.type?.value;
    const [formBuilder, loading] = useFormBuilderByAutomationType(automation, type);

    const fields = formBuilder?.fields ?? [];

    useEffect(() => {
        fieldsRef.current = fields;
    }, [fields, fieldsRef]);

    if (!automation || !type) return null;
    if (loading) return <Loader />;

    if (fields.length > 0) {
        return (
            <>
                {fields.map((field) => (
                    <FormInput
                        key={field.key}
                        name={field.key}
                        label={field.label}
                        type={field.inputType}
                        placeholder={field.placeholder}
                    />
                ))}
            </>
        );
    }

    return (
        <FormTextArea
            name="paramsText"
            label="Parameters (JSON)"
            rows={10}
        />
    );
};

export const AutomationInfoForm = ({
    initialValues,
    onSubmit,
    saving = false,
    submitLabel = 'Save',
}: AutomationInfoFormProps) => {
    const fieldsRef = useRef<FormBuilderField[]>([]);

    const validate = (values: FormValues) => {
        const errors: Record<string, string> = {};
        if (!values.automation) errors.automation = 'Select an automation';
        if (!values.type) errors.type = 'Select a type';

        const fields = fieldsRef.current;

        if (fields.length > 0) {
            for (const field of fields) {
                if (field.required && !values[field.key]) {
                    errors[field.key] = `${field.label} is required`;
                }
            }
        } else if (values.automation && values.type) {
            try {
                const parsed = JSON.parse(values.paramsText);
                if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    errors.paramsText = 'Parameters must be a valid JSON object';
                }
            } catch {
                errors.paramsText = 'Parameters must be a valid JSON object';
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
                const params = formValuesToParams(values, fieldsRef.current);
                await onSubmit({
                    automation: values.automation!.value,
                    type: values.type!.value,
                    params,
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
                    <ParamFields fieldsRef={fieldsRef} />
                    <SubmitButton disabled={saving}>{submitLabel}</SubmitButton>
                </FormContainer>
            </Form>
        </Formik>
    );
};
