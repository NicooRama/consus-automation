import { FormBuilder, FormBuilderField, FormBuilderCategory } from './formBuilders.interface';
import { getNestedValue, setNestedValue } from '../shared/objectPath';

// Maps a stored object (params/credentials) onto Formik values keyed by the
// form-builder fields. 'options' fields resolve to their whole option object
// (what @consus FormSelect expects), booleans default to false, others to ''.
export const objectToFieldValues = (
    source: Record<string, any>,
    fields?: FormBuilderField[],
): Record<string, any> => {
    if (!fields?.length) return {};
    const values: Record<string, any> = {};
    for (const field of fields) {
        const raw = getNestedValue(source, field.key);
        if (field.inputType === 'options' && field.options) {
            setNestedValue(values, field.key, field.options.find((o) => o.value === raw) ?? null);
        } else if (field.inputType === 'boolean') {
            setNestedValue(values, field.key, raw ?? false);
        } else {
            setNestedValue(values, field.key, raw ?? '');
        }
    }
    return values;
};

// Maps Formik values back to a stored object (params/credentials), unwrapping
// 'options' fields from their option object down to the raw value.
export const fieldValuesToObject = (
    values: Record<string, any>,
    fields: FormBuilderField[],
): Record<string, any> => {
    const result: Record<string, any> = {};
    for (const field of fields) {
        const val = getNestedValue(values, field.key);
        if (field.inputType === 'options' && val && typeof val === 'object') {
            setNestedValue(result, field.key, val.value);
        } else if (field.inputType === 'boolean') {
            setNestedValue(result, field.key, val ?? false);
        } else {
            setNestedValue(result, field.key, val ?? '');
        }
    }
    return result;
};

export const findFormBuilder = (
    formBuilders: FormBuilder[],
    automation: string,
    type: string,
    category: FormBuilderCategory = 'params',
): FormBuilder | undefined =>
    formBuilders.find(
        (fb) => fb.automation === automation && fb.type === type && fb.category === category,
    );
