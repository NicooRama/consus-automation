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
}
