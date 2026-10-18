import React, { useRef, useState } from 'react';
import {
    FormCheckbox,
    FormContainer,
    FormInput,
    FormSelect,
    FormTextArea,
    SubmitButton,
} from '@consus/react-forms';
import { AutoGrid, Button, Card, Heading, IconButton } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faXmark } from '@fortawesome/free-solid-svg-icons';
import clsx from 'clsx';
import { FieldArray, Form, Formik, useFormikContext } from 'formik';
import {
    AUTOMATION_OPTIONS,
    AutomationName,
    CREDENTIAL_TYPE_OPTIONS,
    TYPE_OPTIONS,
} from '../../automationsInfo/automationsInfo.interface';
import {
    CATEGORY_OPTIONS,
    FIELD_INPUT_TYPE_OPTIONS,
    FieldInputType,
    FieldOption,
    FormBuilderCategory,
    FormBuilderField,
    FormBuilderPayload,
    FormBuilderType,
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
    runtime: boolean;
    optionsText: string;
}

interface FormValues {
    automation?: Option<AutomationName>;
    type?: Option<FormBuilderType>;
    category: Option<FormBuilderCategory>;
    fields: FieldFormValue[];
}

export interface FormBuilderFormProps {
    initialValues: FormValues;
    onSubmit: (payload: FormBuilderPayload) => void | Promise<void>;
    saving?: boolean;
    submitLabel?: string;
}

const optionsToText = (options?: FieldOption[]): string =>
    options?.map((o) => `${o.value}:${o.label}`).join('\n') ?? '';

const textToOptions = (text: string): FieldOption[] =>
    text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const idx = line.indexOf(':');
            if (idx === -1) return { value: line, label: line };
            return { value: line.slice(0, idx), label: line.slice(idx + 1) };
        });

const newField = (): FieldFormValue => ({
    key: '',
    label: '',
    inputType: FIELD_INPUT_TYPE_OPTIONS[0],
    required: false,
    placeholder: '',
    runtime: false,
    optionsText: '',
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

const ALL_TYPE_OPTIONS: Option<FormBuilderType>[] = [...TYPE_OPTIONS, ...CREDENTIAL_TYPE_OPTIONS];

export const formBuilderToFormValues = (
    fb?: {
        automation?: AutomationName;
        type?: FormBuilderType;
        category?: FormBuilderCategory;
        fields?: FormBuilderField[];
    }
): FormValues => ({
    automation: AUTOMATION_OPTIONS.find((o) => o.value === fb?.automation),
    type: ALL_TYPE_OPTIONS.find((o) => o.value === fb?.type),
    category: CATEGORY_OPTIONS.find((o) => o.value === fb?.category) ?? CATEGORY_OPTIONS[0],
    fields: fb?.fields?.map((f) => ({
        key: f.key,
        label: f.label,
        inputType: FIELD_INPUT_TYPE_OPTIONS.find((o) => o.value === f.inputType) ?? FIELD_INPUT_TYPE_OPTIONS[0],
        required: f.required,
        placeholder: f.placeholder ?? '',
        runtime: f.runtime ?? false,
        optionsText: optionsToText(f.options),
    })) ?? [],
});

const FieldCardContent = ({ name, value }: { name: string; value: FieldFormValue }) => {
    const isOptions = value.inputType?.value === 'options';

    return (
        <>
            <FormInput name={`${name}.key`} label="Key" />
            <FormInput name={`${name}.label`} label="Label" />
            <FormSelect
                name={`${name}.inputType`}
                label="Input Type"
                options={FIELD_INPUT_TYPE_OPTIONS}
                render={(option: Option<FieldInputType>) => option?.label}
            />
            {isOptions && (
                <FormTextArea
                    name={`${name}.optionsText`}
                    label="Options (value:label, one per line)"
                    placeholder={'cash_ars:Pesos ARS\nusdt:USDT\ncash_usd:Cash USD'}
                    // Ver AutomationInfoForm: `rows` funciona en runtime pero no
                    // esta en el tipo, que deriva de las props de <input>.
                    {...({ rows: 4 } as object)}
                />
            )}
            {!isOptions && (
                <FormInput name={`${name}.placeholder`} label="Placeholder" />
            )}
            <FormCheckbox name={`${name}.required`} label="Required" />
            <FormCheckbox name={`${name}.runtime`} label="Runtime (execution param)" />
        </>
    );
};

const DraggableFieldList = () => {
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const dragIndex = useRef<number | null>(null);
    const [overIndex, setOverIndex] = useState<number | null>(null);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

    const handleDragStart = (index: number) => {
        dragIndex.current = index;
        setDraggingIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        setOverIndex(index);
    };

    const handleDrop = (index: number) => {
        const from = dragIndex.current;
        if (from == null || from === index) return;
        const fields = [...values.fields];
        const [item] = fields.splice(from, 1);
        fields.splice(index, 0, item);
        setFieldValue('fields', fields);
    };

    const handleDragEnd = () => {
        dragIndex.current = null;
        setDraggingIndex(null);
        setOverIndex(null);
    };

    return (
        <FieldArray name="fields">
            {({ remove, push }) => (
                <section className="flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-sm">
                        <Heading level={2} size="md">Fields</Heading>
                        <Button
                            variant="outline"
                            intent="brand"
                            size="sm"
                            iconStart={<FontAwesomeIcon icon={faPlus} />}
                            onClick={() => push(newField())}
                        >
                            Add field
                        </Button>
                    </div>
                    <AutoGrid minItemWidth={260}>
                        {values.fields.map((field, index) => (
                            <Card
                                key={index}
                                draggable
                                onDragStart={() => handleDragStart(index)}
                                onDragOver={(e) => handleDragOver(e, index)}
                                onDragLeave={() => setOverIndex(null)}
                                onDrop={() => handleDrop(index)}
                                onDragEnd={handleDragEnd}
                                padding="md"
                                className={clsx(
                                    'gap-sm transition-shadow',
                                    draggingIndex === index && 'opacity-40',
                                    overIndex === index && draggingIndex !== index && 'ring-2 ring-brand-line',
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="cursor-grab px-sm text-md text-fg-subtle select-none" aria-hidden>&#9776;</span>
                                    <IconButton
                                        icon={faXmark}
                                        variant="ghost"
                                        intent="danger"
                                        size="sm"
                                        aria-label={`Remove field ${field.label || index + 1}`}
                                        onClick={() => remove(index)}
                                    />
                                </div>
                                <FieldCardContent name={`fields.${index}`} value={field} />
                            </Card>
                        ))}
                    </AutoGrid>
                </section>
            )}
        </FieldArray>
    );
};

// The type options depend on the category: a 'credentials' form is keyed by the
// coarse credential type (shared across an automation group), while a 'params'
// form is keyed by the fine automation type.
const TypeSelect = () => {
    const { values } = useFormikContext<FormValues>();
    const options = values.category?.value === 'credentials' ? CREDENTIAL_TYPE_OPTIONS : TYPE_OPTIONS;
    return (
        <FormSelect
            name="type"
            label="Type"
            options={options}
            placeholder="Select a type"
            render={(option: Option<FormBuilderType>) => option?.label}
        />
    );
};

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
                    ...(f.runtime ? { runtime: true } : {}),
                    ...(f.inputType.value === 'options' && f.optionsText
                        ? { options: textToOptions(f.optionsText) }
                        : {}),
                }));
                await onSubmit({
                    automation: values.automation!.value,
                    type: values.type!.value,
                    category: values.category.value,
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
                        name="category"
                        label="Category"
                        options={CATEGORY_OPTIONS}
                        render={(option: Option<FormBuilderCategory>) => option?.label}
                    />
                    <TypeSelect />
                    <DraggableFieldList />
                    <div className="flex justify-end">
                        <SubmitButton intent="brand" disabled={saving}>{submitLabel}</SubmitButton>
                    </div>
                </FormContainer>
            </Form>
        </Formik>
    );
};
