import React, { useState } from 'react';
import { Button, Checkbox, FlexContainer, Input, Loader, Select, Text } from '@consus/react-ui';
import { FormBuilderField, FieldOption } from '../../formBuilders/formBuilders.interface';

interface RunAutomationModalProps {
    title: string;
    fields: FormBuilderField[];
    defaultValues: Record<string, string>;
    onRun: (params: Record<string, string>) => Promise<void>;
    onClose: () => void;
}

const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
};

const modalStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 24,
    minWidth: 400,
    maxWidth: 500,
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
};

export const RunAutomationModal = ({
    title,
    fields,
    defaultValues,
    onRun,
    onClose,
}: RunAutomationModalProps) => {
    const [values, setValues] = useState<Record<string, string>>(() => {
        const initial: Record<string, string> = {};
        for (const field of fields) {
            initial[field.key] = defaultValues[field.key] ?? (field.inputType === 'boolean' ? 'false' : '');
        }
        return initial;
    });
    const [running, setRunning] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (key: string, value: string) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        for (const field of fields) {
            if (field.required && !values[field.key]) {
                setError(`${field.label} is required`);
                return;
            }
        }
        setError(null);
        setRunning(true);
        try {
            await onRun(values);
        } catch (e: any) {
            setError(e?.response?.data?.message ?? e?.message ?? 'Error running automation');
        } finally {
            setRunning(false);
        }
    };

    return (
        <div style={overlayStyle} onClick={onClose}>
            <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                <FlexContainer direction="column" gap="sm">
                    <Text size="md" weight="bold">{title}</Text>

                    {fields.map((field) => (
                        <FlexContainer key={field.key} direction="column" gap="xxs">
                            <Text size="xs" color="fade">{field.label}</Text>
                            {field.inputType === 'options' && field.options ? (
                                <Select
                                    items={field.options}
                                    selected={field.options.find((o) => o.value === values[field.key]) ?? null}
                                    placeholder={field.placeholder}
                                    onChange={(option: FieldOption) => handleChange(field.key, option.value)}
                                    render={(option: FieldOption) => option?.label}
                                />
                            ) : field.inputType === 'boolean' ? (
                                <Checkbox
                                    checked={values[field.key] === 'true'}
                                    onChange={(checked) => handleChange(field.key, String(checked))}
                                >
                                    {field.label}
                                </Checkbox>
                            ) : (
                                <Input
                                    type={field.inputType === 'number' ? 'text' : (field.inputType as 'text' | 'email' | 'password')}
                                    placeholder={field.placeholder}
                                    value={values[field.key] ?? ''}
                                    onTextChange={(val) => handleChange(field.key, val)}
                                    size='sm'
                                />
                            )}
                        </FlexContainer>
                    ))}

                    {error && <Text size="sm" style={{ color: 'red' }}>{error}</Text>}

                    <FlexContainer direction="row" justify="flex-end" gap="sm">
                        <Button onClick={onClose} disabled={running}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={running}>
                            {running ? <Loader /> : 'Run'}
                        </Button>
                    </FlexContainer>
                </FlexContainer>
            </div>
        </div>
    );
};
