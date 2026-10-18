import { Badge } from '@consus/react-ui';
import { AutomationRunStatus } from '../automationRunHistory.interface';

/** El estado de una ejecución: el color acompaña a la palabra, nunca la reemplaza. */
export const RunStatusBadge = ({ status }: { status: AutomationRunStatus }) => (
    <Badge intent={status === 'success' ? 'success' : 'danger'} size="sm" dot>
        {status === 'success' ? 'Éxito' : 'Error'}
    </Badge>
);
