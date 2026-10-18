import React, { useEffect, useMemo, useState } from 'react';
import { BackofficeTable, Button, Text } from '@consus/react-ui';
import { ColumnDef } from '@tanstack/react-table';
import dateFormat from 'dateformat';
import '../../shared/dateformat.spanish';
import { automationLabel, typeLabel } from '../../automationsInfo/automationsInfo.interface';
import { AutomationRun } from '../automationRunHistory.interface';
import { RunStatusBadge } from './RunStatusBadge';
import { AutomationRunDetailModal } from './AutomationRunDetailModal';

const PAGE_SIZE = 10;

// BackofficeTable reads these extras straight off the columnDef for the header.
type RunColumn = ColumnDef<AutomationRun> & { align?: string; width?: string };

// BackofficeTable solo aplica `align` al encabezado: sus <td> quedan centrados.
const Left = ({ children }: { children: React.ReactNode }) => <div className="text-left">{children}</div>;

const summaryText = (run: AutomationRun): string => {
    if (run.result?.amount != null) return `$${run.result.amount}`;
    return run.message ?? '-';
};

const columns: RunColumn[] = [
    {
        header: 'Fecha',
        accessorKey: 'createdAt',
        cell: (info) => <Left>{dateFormat(new Date(info.row.original.createdAt), 'dd/mm/yyyy HH:MM')}</Left>,
        align: 'left',
        width: '160px',
    },
    {
        header: 'Automatización',
        accessorKey: 'automation',
        cell: (info) => <Left>{automationLabel(info.row.original.automation)}</Left>,
        align: 'left',
    },
    {
        header: 'Tipo',
        accessorKey: 'type',
        cell: (info) => <Left>{typeLabel(info.row.original.type)}</Left>,
        align: 'left',
    },
    {
        header: 'Estado',
        accessorKey: 'status',
        cell: (info) => <RunStatusBadge status={info.row.original.status} />,
        align: 'center',
        width: '120px',
    },
    {
        header: 'Resumen',
        id: 'summary',
        cell: (info) => <Left>{summaryText(info.row.original)}</Left>,
        align: 'left',
    },
];

interface AutomationRunsTableProps {
    runs: AutomationRun[];
}

// Paginado a mano: ListPaginationBar/PaginationBar de @consus no se usan acá
// (ver la memoria del proyecto sobre su crash bajo Vite).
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
        <div className="flex w-full flex-col gap-md">
            <BackofficeTable<AutomationRun>
                data={pageItems}
                columns={columns}
                onRowClick={(run) => setSelected(run)}
            />
            {pageCount > 1 && (
                <nav aria-label="Paginación" className="flex items-center justify-end gap-sm">
                    <Button
                        variant="outline"
                        intent="neutral"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0}
                    >
                        Anterior
                    </Button>
                    <Text size="sm" color="muted">{page + 1} / {pageCount}</Text>
                    <Button
                        variant="outline"
                        intent="neutral"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                        disabled={page >= pageCount - 1}
                    >
                        Siguiente
                    </Button>
                </nav>
            )}
            {selected && (
                <AutomationRunDetailModal run={selected} onClose={() => setSelected(null)} />
            )}
        </div>
    );
};
