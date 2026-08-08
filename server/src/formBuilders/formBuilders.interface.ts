import { AutomationName, FormBuilderType } from '../automationsInfo/automationsInfo.interface';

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
}
