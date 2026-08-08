import React from 'react';
import { FlexContainer, Text } from '@consus/react-ui';
import { FormBuilderField } from '../formBuilders.interface';
import { getNestedValue } from '../../shared/objectPath';

const maskValue = (value: string): string => '•'.repeat(value.substring(0, 10).length);

interface FieldValueTextProps {
    field: FormBuilderField;
    source: Record<string, any>;
}

// Read-only display of a single form-builder field's value from a stored
// object, masking password fields. Renders null when the value is empty.
export const FieldValueText = ({ field, source }: FieldValueTextProps) => {
    const raw = getNestedValue(source, field.key);
    if (raw == null || raw === '') return null;
    const display = field.inputType === 'password' ? maskValue(String(raw)) : String(raw);
    return (
        <FlexContainer direction="row" align="baseline" style={{ margin: '2px 0' }}>
            <Text color="fade" style={{ textTransform: 'uppercase' }} size="xxs">{field.label}: </Text>
            <Text size="sm">{display}</Text>
        </FlexContainer>
    );
};
