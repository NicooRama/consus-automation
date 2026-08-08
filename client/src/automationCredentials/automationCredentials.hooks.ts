import { useMutation, useQuery, useQueryClient } from 'react-query';
import { AutomationCredentialsService } from './automationCredentials.service';
import { AutomationCredential, AutomationCredentialPayload } from './automationCredentials.interface';

const key = 'automationCredentials';

export const useAutomationCredentials = (): [AutomationCredential[], boolean] => {
    const { data, isLoading } = useQuery([key], () => AutomationCredentialsService.all());
    return [data ?? [], isLoading];
};

export const useAutomationCredential = (id?: string): [AutomationCredential | undefined, boolean] => {
    const { data, isLoading } = useQuery(
        [key, id],
        () => (id ? AutomationCredentialsService.find(id) : Promise.resolve(undefined)),
        { enabled: !!id },
    );
    return [data, isLoading];
};

export const useSaveAutomationCredential = () => {
    const queryClient = useQueryClient();
    const { mutateAsync, isLoading } = useMutation(
        ({ id, data }: { id?: string; data: AutomationCredentialPayload }) =>
            id ? AutomationCredentialsService.update(id, data) : AutomationCredentialsService.create(data),
        { onSuccess: () => queryClient.invalidateQueries([key]) },
    );
    return { save: mutateAsync, saving: isLoading };
};

export const useRemoveAutomationCredential = () => {
    const queryClient = useQueryClient();
    const { mutateAsync, isLoading } = useMutation(
        (id: string) => AutomationCredentialsService.remove(id),
        { onSuccess: () => queryClient.invalidateQueries([key]) },
    );
    return { remove: mutateAsync, removing: isLoading };
};
