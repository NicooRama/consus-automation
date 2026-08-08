import React, { useEffect, useMemo, useState } from 'react';
import { BackofficeTable, Button, FlexContainer, Text } from '@consus/react-ui';
import { ColumnDef } from '@tanstack/react-table';
import dateFormat from 'dateformat';
import '../../shared/dateformat.spanish';
import { automationLabel, typeLabel } from '../../automationsInfo/automationsInfo.interface';
import { AutomationRun, AutomationRunStatus } from '../automationRunHistory.interface';
import { AutomationRunDetailModal } from './AutomationRunDetailModal';

const PAGE_SIZE = 10;

// BackofficeTable reads these extras straight off the columnDef for the header.
type RunColumn = ColumnDef<AutomationRun> & { align?: string; width?: string };

const StatusBadge = ({ status }: { status: AutomationRunStatus }) => (
    <Text
        size="sm"
        style={{ color: status === 'success' ? '#2e7d32' : '#c62828', fontWeight: 600 }}
    >
        {status === 'success' ? 'Éxito' : 'Error'}
    </Text>
);

const summaryText = (run: AutomationRun): string => {
    if (run.result?.amount != null) return `$${run.result.amount}`;
    return run.message ?? '-';
};

const columns: RunColumn[] = [
    {
        header: 'Fecha',
        accessorKey: 'createdAt',
        cell: (info) => dateFormat(new Date(info.row.original.createdAt), 'dd/mm/yyyy HH:MM'),
        align: 'left',
        width: '160px',
    },
    {
        header: 'Automatización',
        accessorKey: 'automation',
        cell: (info) => automationLabel(info.row.original.automation),
        align: 'left',
    },
    {
        header: 'Tipo',
        accessorKey: 'type',
        cell: (info) => typeLabel(info.row.original.type),
        align: 'left',
    },
    {
        header: 'Estado',
        accessorKey: 'status',
        cell: (info) => <StatusBadge status={info.row.original.status} />,
        align: 'center',
        width: '120px',
    },
    {
        header: 'Resumen',
        id: 'summary',
        cell: (info) => summaryText(info.row.original),
        align: 'left',
    },
];

interface AutomationRunsTableProps {
    runs: AutomationRun[];
}

export const AutomationRunsTable = ({ runs }: AutomationRunsTableProps) => {
    const [page, setPage] = useState(0);
    const [selected, setSelected] = useState<AutomationRun | null>(null);

    const pageCount = Math.max(1, Math.ceil(runs.length / PAGE_SIZE));

    // Reset to the first page whenever the underlying data changes (e.g. refetch).
    useEffect(() => {
        setPage(0);
    }, [runs]);

    const pageItems = useMemo(
        () => runs.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
        [runs, page],
    );

    return (
        <FlexContainer direction="column" gap="sm" style={{ width: '100%' }}>
            <BackofficeTable<AutomationRun>
                data={pageItems}
                columns={columns}
                onRowClick={(run) => setSelected(run)}
            />
            {pageCount > 1 && (
                <FlexContainer direction="row" align="center" justify="flex-end" gap="sm">
                    <Button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
                        Anterior
                    </Button>
                    <Text size="sm">{page + 1} / {pageCount}</Text>
                    <Button
                        onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                        disabled={page >= pageCount - 1}
                    >
                        Siguiente
                    </Button>
                </FlexContainer>
            )}
            {selected && (
                <AutomationRunDetailModal run={selected} onClose={() => setSelected(null)} />
            )}
        </FlexContainer>
    );
};
