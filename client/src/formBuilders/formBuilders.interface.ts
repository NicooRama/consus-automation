import { AutomationName, AutomationInfoType } from '../automationsInfo/automationsInfo.interface';

export type FieldInputType = 'text' | 'password' | 'number' | 'email';

export interface FormBuilderField {
    key: string;
    label: string;
    inputType: FieldInputType;
    required: boolean;
    placeholder?: string;
}

export interface FormBuilder {
    _id?: string;
    automation: AutomationName;
    type: AutomationInfoType;
    fields: FormBuilderField[];
    createdAt?: string;
    updatedAt?: string;
}

export interface FormBuilderPayload {
    automation: AutomationName;
    type: AutomationInfoType;
    fields: FormBuilderField[];
}

export const FIELD_INPUT_TYPE_OPTIONS: { value: FieldInputType; label: string }[] = [
    { value: 'text', label: 'Text' },
    { value: 'password', label: 'Password' },
    { value: 'number', label: 'Number' },
    { value: 'email', label: 'Email' },
];
