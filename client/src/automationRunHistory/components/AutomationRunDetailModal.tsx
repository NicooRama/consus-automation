import React from 'react';
import { Button, FlexContainer, Text } from '@consus/react-ui';
import { automationLabel, typeLabel } from '../../automationsInfo/automationsInfo.interface';
import { AutomationRun } from '../automationRunHistory.interface';

interface AutomationRunDetailModalProps {
    run: AutomationRun;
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
    minWidth: 420,
    maxWidth: 560,
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
};

const preStyle: React.CSSProperties = {
    background: '#f5f5f5',
    borderRadius: 6,
    padding: 12,
    margin: 0,
    fontSize: 12,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <FlexContainer direction="column" gap="xxs">
        <Text size="xxs" color="fade" style={{ textTransform: 'uppercase' }}>{label}</Text>
        {children}
    </FlexContainer>
);

const hasEntries = (obj?: Record<string, any>) => !!obj && Object.keys(obj).length > 0;

export const AutomationRunDetailModal = ({ run, onClose }: AutomationRunDetailModalProps) => {
    const isSuccess = run.status === 'success';
    return (
        <div style={overlayStyle} onClick={onClose}>
            <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                <FlexContainer direction="column" gap="sm">
                    <Text size="md" weight="bold">
                        {automationLabel(run.automation)} — {typeLabel(run.type)}
                    </Text>

                    <Row label="Estado">
                        <Text size="sm" style={{ color: isSuccess ? '#2e7d32' : '#c62828', fontWeight: 600 }}>
                            {isSuccess ? 'Éxito' : 'Error'}
                        </Text>
                    </Row>

                    <Row label="Fecha">
                        <Text size="sm">{new Date(run.createdAt).toLocaleString('es-AR')}</Text>
                    </Row>

                    {run.durationMs != null && (
                        <Row label="Duración">
                            <Text size="sm">{(run.durationMs / 1000).toFixed(1)} s</Text>
                        </Row>
                    )}

                    {run.credentialName && (
                        <Row label="Credencial">
                            <Text size="sm">{run.credentialName}</Text>
                        </Row>
                    )}

                    {run.message && (
                        <Row label="Mensaje">
                            <Text size="sm">{run.message}</Text>
                        </Row>
                    )}

                    {hasEntries(run.params) && (
                        <Row label="Parámetros">
                            <pre style={preStyle}>{JSON.stringify(run.params, null, 2)}</pre>
                        </Row>
                    )}

                    {hasEntries(run.result) && (
                        <Row label="Resultado">
                            <pre style={preStyle}>{JSON.stringify(run.result, null, 2)}</pre>
                        </Row>
                    )}

                    <FlexContainer direction="row" justify="flex-end" gap="sm">
                        <Button onClick={onClose}>Cerrar</Button>
                    </FlexContainer>
                </FlexContainer>
            </div>
        </div>
    );
};
