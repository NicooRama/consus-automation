import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AutoGrid, Button, EmptyState, PageContainer } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useAutomationsInfo, useRemoveAutomationInfo } from '../automationsInfo.hooks';
import { AutomationInfo, automationLabel, typeLabel, getAutomationEndpoint } from '../automationsInfo.interface';
import { AutomationsInfoService } from '../automationsInfo.service';
import { useFormBuilders } from '../../formBuilders/formBuilders.hooks';
import { FormBuilder } from '../../formBuilders/formBuilders.interface';
import { RunAutomationModal } from '../components/RunAutomationModal';
import { AutomationsInfoListCard } from '../components/AutomationsInfoListCard';
import { getNestedValue, setNestedValue } from '../../shared/objectPath';
import { NotifierService } from '../../shared/notifier.service';
import { PageHeader } from '../../shared/components/PageHeader';
import { CardsSkeleton } from '../../shared/components/CardsSkeleton';

interface RunModalState {
    item: AutomationInfo;
    formBuilder: FormBuilder;
}

// Automations return heterogeneous payloads; surface the meaningful bit when
// there is one, otherwise a generic confirmation.
const runResultMessage = (result: any): string => {
    if (result?.amount != null) return `Facturación del año: $${result.amount}`;
    if (result?.ip) {
        return result.updated
            ? `DNS actualizado a ${result.ip}`
            : `El DNS ya apuntaba a ${result.ip}`;
    }
    return 'Automation executed successfully';
};

export const AutomationsInfoListPage = () => {
    const navigate = useNavigate();
    const [items, loading] = useAutomationsInfo();
    const [formBuilders, fbLoading] = useFormBuilders();
    const { remove } = useRemoveAutomationInfo();
    const [runModal, setRunModal] = useState<RunModalState | null>(null);
    const [running, setRunning] = useState<string | null>(null);

    const onRemove = async (item: AutomationInfo) => {
        if (!item._id) return;
        try {
            await remove(item._id);
            NotifierService.showSuccess('Automation deleted');
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message);
        }
    };

    // Runs the automation resolving its endpoint + HTTP verb from the automation
    // type. `runtimeParams` are the values collected from the run modal (empty
    // for automations with no input fields, e.g. query_billing).
    const executeRun = async (item: AutomationInfo, runtimeParams: Record<string, string>) => {
        const mapped = getAutomationEndpoint(item.automation, item.type);
        if (!mapped) return;
        const nestedParams: Record<string, any> = {};
        for (const [key, value] of Object.entries(runtimeParams)) {
            setNestedValue(nestedParams, key, value);
        }
        const allParams = {
            ...item.params,
            ...nestedParams,
            ...(item.credentialId ? { credentialId: item.credentialId } : {}),
        };
        const result = await AutomationsInfoService.runAutomation(
            mapped.endpoint,
            mapped.method,
            allParams,
        );
        if (result?.success === false) {
            throw new Error(result?.message ?? 'Automation failed');
        }
        NotifierService.showSuccess(runResultMessage(result));
    };

    const onRunClick = (item: AutomationInfo, fb?: FormBuilder) => {
        if (fb && fb.fields.length > 0) {
            setRunModal({ item, formBuilder: fb });
            return;
        }
        onDirectRun(item);
    };

    // Automations without input fields run immediately (no modal).
    const onDirectRun = async (item: AutomationInfo) => {
        if (!item._id) return;
        setRunning(item._id);
        try {
            await executeRun(item, {});
        } catch (error: any) {
            NotifierService.showError(error?.response?.data?.message ?? error?.message);
        } finally {
            setRunning(null);
        }
    };

    const onRunFromModal = async (params: Record<string, string>) => {
        if (!runModal) return;
        await executeRun(runModal.item, params);
        setRunModal(null);
    };

    const goToNew = () => navigate('/automations-info/new');

    return (
        <PageContainer rhythm="none">
            <PageHeader
                title="Automatizaciones"
                subtitle={loading ? undefined : `${items.length} configurada${items.length === 1 ? '' : 's'}`}
                action={
                    <Button intent="brand" size="sm" iconStart={<FontAwesomeIcon icon={faPlus} />} onClick={goToNew}>
                        Crear automatización
                    </Button>
                }
            />

            <div className="pt-lg pb-x1">
                {loading || fbLoading ? (
                    <CardsSkeleton />
                ) : items.length === 0 ? (
                    <EmptyState
                        title="No hay automatizaciones configuradas"
                        description="Creá la primera para poder ejecutarla desde acá."
                        action={<Button intent="brand" onClick={goToNew}>Crear automatización</Button>}
                    />
                ) : (
                    <AutoGrid minItemWidth={320}>
                        {items.map((item) => (
                            <AutomationsInfoListCard
                                key={item._id}
                                item={item}
                                formBuilders={formBuilders}
                                running={running}
                                onRemove={onRemove}
                                onRunClick={onRunClick}
                            />
                        ))}
                    </AutoGrid>
                )}
            </div>

            {runModal && (
                <RunAutomationModal
                    title={`Run ${automationLabel(runModal.item.automation)} — ${typeLabel(runModal.item.type)}`}
                    fields={runModal.formBuilder.fields}
                    defaultValues={(() => {
                        const defaults: Record<string, string> = {};
                        for (const field of runModal.formBuilder.fields) {
                            const val = getNestedValue(runModal.item.params, field.key);
                            if (val != null) defaults[field.key] = String(val);
                        }
                        return defaults;
                    })()}
                    onRun={onRunFromModal}
                    onClose={() => setRunModal(null)}
                />
            )}
        </PageContainer>
    );
};
