import React from 'react';
import { Button, Modal, Overline, Text } from '@consus/react-ui';
import { automationLabel, typeLabel } from '../../automationsInfo/automationsInfo.interface';
import { AutomationRun } from '../automationRunHistory.interface';
import { RunStatusBadge } from './RunStatusBadge';

interface AutomationRunDetailModalProps {
    run: AutomationRun;
    onClose: () => void;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-xs">
        <Overline tag="span" color="muted">{label}</Overline>
        {children}
    </div>
);

const Json = ({ value }: { value: unknown }) => (
    <pre className="m-0 rounded-md bg-surface-sunken p-md text-xs whitespace-pre-wrap break-words">
        {JSON.stringify(value, null, 2)}
    </pre>
);

const hasEntries = (obj?: Record<string, any>) => !!obj && Object.keys(obj).length > 0;

export const AutomationRunDetailModal = ({ run, onClose }: AutomationRunDetailModalProps) => (
    <Modal
        open
        onClose={onClose}
        size="lg"
        title={`${automationLabel(run.automation)} — ${typeLabel(run.type)}`}
        footer={<Button variant="outline" intent="neutral" onClick={onClose}>Cerrar</Button>}
    >
        <div className="flex flex-col gap-md">
            <Row label="Estado">
                <div><RunStatusBadge status={run.status} /></div>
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
                    <Json value={run.params} />
                </Row>
            )}

            {hasEntries(run.result) && (
                <Row label="Resultado">
                    <Json value={run.result} />
                </Row>
            )}
        </div>
    </Modal>
);
