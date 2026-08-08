import { AutomationName, AutomationInfoType, AutomationCredentialType } from '../automationsInfo/automationsInfo.interface';

// A form builder is keyed by a fine automation type when it defines runtime
// params, and by a coarse credential type when it defines credential fields
// (category 'credentials'), which are shared across an automation group.
export type FormBuilderType = AutomationInfoType | AutomationCredentialType;

export type FieldInputType = 'text' | 'password' | 'number' | 'email' | 'options' | 'boolean';

export interface FieldOption {
    value: string;
    label: string;
}

export type FormBuilderCategory = 'params' | 'credentials';

export interface FormBuilderField {
    key: string;
    label: string;
    inputType: FieldInputType;
    required: boolean;
    placeholder?: string;
    runtime?: boolean;
    options?: FieldOption[];
}

export interface FormBuilder {
    _id?: string;
    automation: AutomationName;
    type: FormBuilderType;
    category: FormBuilderCategory;
    fields: FormBuilderField[];
    createdAt?: string;
    updatedAt?: string;
}

export interface FormBuilderPayload {
    automation: AutomationName;
    type: FormBuilderType;
    category: FormBuilderCategory;
    fields: FormBuilderField[];
}

export const CATEGORY_OPTIONS: { value: FormBuilderCategory; label: string }[] = [
    { value: 'params', label: 'Params' },
    { value: 'credentials', label: 'Credentials' },
];

export const FIELD_INPUT_TYPE_OPTIONS: { value: FieldInputType; label: string }[] = [
    { value: 'text', label: 'Text' },
    { value: 'password', label: 'Password' },
    { value: 'number', label: 'Number' },
    { value: 'email', label: 'Email' },
    { value: 'options', label: 'Options' },
    { value: 'boolean', label: 'Boolean' },
];
