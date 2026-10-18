import React, { useState } from 'react';
import { Button, Checkbox, Field, Input, Modal, Select, Text } from '@consus/react-ui';
import { FormBuilderField, FieldOption } from '../../formBuilders/formBuilders.interface';

interface RunAutomationModalProps {
    title: string;
    fields: FormBuilderField[];
    defaultValues: Record<string, string>;
    onRun: (params: Record<string, string>) => Promise<void>;
    onClose: () => void;
}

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

    const handleSubmit = async (event?: React.FormEvent) => {
        event?.preventDefault();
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

    // Mientras corre no se cierra: perderíamos el resultado (o el error) de la ejecución.
    const close = () => {
        if (!running) onClose();
    };

    return (
        <Modal
            open
            onClose={close}
            title={title}
            closeOnBackdrop={!running}
            footer={
                <>
                    <Button variant="ghost" intent="neutral" onClick={close} disabled={running}>Cancel</Button>
                    <Button intent="brand" type="submit" form="run-automation-form" loading={running}>Run</Button>
                </>
            }
        >
            <form id="run-automation-form" className="flex flex-col gap-md" onSubmit={handleSubmit}>
                {fields.map((field) =>
                    field.inputType === 'options' && field.options ? (
                        <Field key={field.key} label={field.label} required={field.required}>
                            {(control) => (
                                <Select
                                    {...control}
                                    items={field.options!}
                                    selected={field.options!.find((o) => o.value === values[field.key]) ?? null}
                                    placeholder={field.placeholder}
                                    onChange={(option: FieldOption) => handleChange(field.key, option.value)}
                                    render={(option: FieldOption) => option?.label}
                                />
                            )}
                        </Field>
                    ) : field.inputType === 'boolean' ? (
                        <Checkbox
                            key={field.key}
                            checked={values[field.key] === 'true'}
                            onChange={(checked) => handleChange(field.key, String(checked))}
                        >
                            {field.label}
                        </Checkbox>
                    ) : (
                        <Input
                            key={field.key}
                            label={field.label}
                            required={field.required}
                            type={field.inputType === 'number' ? 'text' : (field.inputType as 'text' | 'email' | 'password')}
                            placeholder={field.placeholder}
                            value={values[field.key] ?? ''}
                            onTextChange={(val) => handleChange(field.key, val)}
                        />
                    )
                )}

                {error && <Text size="sm" intent="danger" role="alert">{error}</Text>}
            </form>
        </Modal>
    );
};
