import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, Button, Card, CardSection, Heading } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { AutomationInfo, automationLabel, typeLabel, getAutomationEndpoint } from '../automationsInfo.interface';
import { FormBuilder } from '../../formBuilders/formBuilders.interface';
import { findFormBuilder } from '../../formBuilders/formBuilders.mapper';
import { FieldValueText } from '../../formBuilders/components/FieldValueText';

interface AutomationsInfoListCardProps {
    item: AutomationInfo;
    formBuilders: FormBuilder[];
    running: string | null;
    onRemove: (item: AutomationInfo) => void;
    onRunClick: (item: AutomationInfo, formBuilder?: FormBuilder) => void;
}

// `onRemove` sigue en las props (el padre lo pasa) pero esta card todavia no
// renderiza el boton de borrar, asi que no se desestructura.
export const AutomationsInfoListCard = ({
    item,
    formBuilders,
    running,
    onRunClick,
}: AutomationsInfoListCardProps) => {
    const navigate = useNavigate();
    const fb = findFormBuilder(formBuilders, item.automation, item.type);
    const editPath = `/automations-info/${item._id}/edit`;

    return (
        <Card as="article" padding="none" clip interactive className="h-full">
            <CardSection className="flex flex-col gap-sm">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                    {/* Un <a> de verdad: la tarjeta se puede abrir en otra pestaña y llegar con teclado. */}
                    <Heading level={2} size="md">
                        <Link to={editPath} className="text-inherit no-underline hover:underline">
                            {automationLabel(item.automation)}
                        </Link>
                    </Heading>
                    <Badge intent="brand" size="sm">{typeLabel(item.type)}</Badge>
                </div>
                {fb?.fields && fb.fields.length > 0 && (
                    <div className="flex flex-col gap-xs">
                        {fb.fields.map((field) => (
                            <FieldValueText key={field.key} field={field} source={item.params} />
                        ))}
                    </div>
                )}
            </CardSection>
            <CardSection divider="top" pushToEnd className="flex items-center justify-end gap-sm">
                <Button variant="ghost" intent="neutral" size="sm" onClick={() => navigate(editPath)}>
                    Editar
                </Button>
                {getAutomationEndpoint(item.automation, item.type) && (
                    <Button
                        intent="brand"
                        size="sm"
                        iconStart={<FontAwesomeIcon icon={faPlay} />}
                        loading={running === item._id}
                        loadingLabel="Ejecutando"
                        onClick={() => onRunClick(item, fb)}
                    >
                        Ejecutar
                    </Button>
                )}
            </CardSection>
        </Card>
    );
};
