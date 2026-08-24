import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, EntityListCard, FlexContainer, IconButton, Text } from '@consus/react-ui';
import { AutomationInfo, automationLabel, typeLabel, getAutomationEndpoint } from '../automationsInfo.interface';
import { FormBuilder } from '../../formBuilders/formBuilders.interface';
import { findFormBuilder } from '../../formBuilders/formBuilders.mapper';
import { FieldValueText } from '../../formBuilders/components/FieldValueText';
import styled from 'styled-components';
import { faPlay } from '@fortawesome/free-solid-svg-icons';

const StyledCard = styled(Card)`
    width: 100%;
    cursor: pointer;
`;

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

    return (
        <StyledCard>
            <FlexContainer direction='row' align='center' gap='sm' style={{ width: '100%' }}>
                <FlexContainer
                    direction='column'
                    gap='xxs'
                    grow={1}
                    onClick={() => navigate(`/automations-info/${item._id}/edit`)}
                >
                    <Text size='md' weight='bold'>
                        {automationLabel(item.automation)} — {typeLabel(item.type)}
                    </Text>
                    {fb?.fields && fb.fields.length > 0 && (
                        <div style={{ margin: '4px 0 0' }}>
                            {fb.fields.map((field) => (
                                <FieldValueText key={field.key} field={field} source={item.params} />
                            ))}
                        </div>
                    )}
                </FlexContainer>
                {getAutomationEndpoint(item.automation, item.type) && (
                    <IconButton
                        onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            onRunClick(item, fb);
                        }}
                        disabled={running === item._id}
                        icon={faPlay}
                        variant='secondary'
                        circle={false}
                    />
                )}
            </FlexContainer>
        </StyledCard>
    );
};
