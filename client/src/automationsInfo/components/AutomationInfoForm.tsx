import React, { useRef, useEffect } from 'react';
import { Formik, Form, useFormikContext } from 'formik';
import { FormSelect, FormInput, FormTextArea, FormCheckbox, SubmitButton, FormContainer } from '@consus/react-forms';
import { Button, FlexContainer, Loader, Text } from '@consus/react-ui';
import { useNavigate } from 'react-router-dom';
import {
    AUTOMATION_OPTIONS,
    TYPE_OPTIONS,
    AutomationInfoPayload,
    AutomationName,
    AutomationInfoType,
    credentialGroup,
} from '../automationsInfo.interface';
import { FormBuilderField, FieldOption } from '../../formBuilders/formBuilders.interface';
import { fieldValuesToObject } from '../../formBuilders/formBuilders.mapper';
import { useFormBuilderByAutomationType } from '../../formBuilders/formBuilders.hooks';
import { getNestedValue } from '../../shared/objectPath';
import { useAutomationCredentials } from '../../automationCredentials/automationCredentials.hooks';
import { AutomationCredential } from '../../automationCredentials/automationCredentials.interface';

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

// When the automation has no form-builder fields, params are entered as raw
// JSON text; otherwise they're mapped from the dynamic fields.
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
        } catch (error) {
            console.error('Error parsing params text:', error);
        }
        return {};
    }

    return fieldValuesToObject(values, fields);
};

const CredentialSelector = () => {
    const { values } = useFormikContext<FormValues>();
    const navigate = useNavigate();
    const [credentials, loading] = useAutomationCredentials();

    const automation = values.automation?.value;
    const type = values.type?.value;

    if (!automation || !type) return null;
    if (loading) return <Loader />;

    const matching = credentials.filter(
        (c: AutomationCredential) =>
            c.automation === automation && c.type === credentialGroup(type),
    );

    if (matching.length === 0) {
        return (
            <FlexContainer direction="row" align="center" gap="sm"
                style={{ padding: '8px 12px', background: '#fff3e0', borderRadius: 6 }}>
                <Text size="sm" style={{ flex: 1 }}>No credentials found for this automation/type.</Text>
                <Button onClick={() => navigate('/automation-credentials/new')}>Create</Button>
            </FlexContainer>
        );
    }

    const options = matching.map((c: AutomationCredential) => ({
        value: c._id!,
        label: c.name,
    }));

    return (
        <FormSelect
            name="credential"
            label="Credential"
            options={options}
            placeholder="Select a credential"
            render={(option: { value: string; label: string }) => option?.label}
        />
    );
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
                            placeholder={field.placeholder}
                        />
                    )
                )}
            </>
        );
    }

    return (
        <FormTextArea
            name="paramsText"
            label="Parameters (JSON)"
            // FormTextArea renderiza un <textarea> pero react-forms lo tipa contra
            // las props de <input>, que no incluyen `rows`. El runtime si lo
            // reenvia al elemento, asi que va spreadeado como en App.tsx.
            {...({ rows: 10 } as object)}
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
                if (field.required && !getNestedValue(values, field.key)) {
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
        
        console.log(errors);

        return errors;
    };

    return (
        <Formik
            initialValues={initialValues}
            validate={validate}
            enableReinitialize
            onSubmit={async (values) => {
                const params = formValuesToParams(values, fieldsRef.current);
                const credentialId = values.credential?.value;
                await onSubmit({
                    automation: values.automation!.value,
                    type: values.type!.value,
                    params,
                    ...(credentialId ? { credentialId } : {}),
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
                    <CredentialSelector />
                    <ParamFields fieldsRef={fieldsRef} />
                    <SubmitButton disabled={saving}>{submitLabel}</SubmitButton>
                </FormContainer>
            </Form>
        </Formik>
    );
};
