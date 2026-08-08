import { useQuery } from 'react-query';
import { AutomationRunHistoryService } from './automationRunHistory.service';
import { AutomationRun } from './automationRunHistory.interface';

const key = 'automationRuns';

export const useAutomationRuns = (): [AutomationRun[], boolean] => {
    const { data, isLoading } = useQuery([key], () => AutomationRunHistoryService.all());
    return [data ?? [], isLoading];
};
