import { useMutation, useQuery, useQueryClient } from "react-query";
import { AutomationsInfoService } from "./automationsInfo.service";
import { AutomationInfo, AutomationInfoPayload } from "./automationsInfo.interface";
import { useLoggedIn } from "../authentication/authentication.hooks";

const key = 'automationsInfo';

export const useAutomationsInfo = (): [AutomationInfo[], boolean] => {
    const { data, isLoading } = useQuery([key], () => {
        return AutomationsInfoService.all();
    });
    return [data ?? [], isLoading];
};

export const useAutomationInfo = (id?: string): [AutomationInfo | undefined, boolean] => {
    const { data, isLoading } = useQuery(
        [key, id],
        () => (id ? AutomationsInfoService.find(id) : Promise.resolve(undefined)),
        { enabled: !!id }
    );
    return [data, isLoading];
};

export const useSaveAutomationInfo = () => {
    const queryClient = useQueryClient();
    const { mutateAsync, isLoading } = useMutation(
        ({ id, data }: { id?: string; data: AutomationInfoPayload }) =>
            id ? AutomationsInfoService.update(id, data) : AutomationsInfoService.create(data),
        { onSuccess: () => queryClient.invalidateQueries([key]) }
    );
    return { save: mutateAsync, saving: isLoading };
};

export const useRemoveAutomationInfo = () => {
    const queryClient = useQueryClient();
    const { mutateAsync, isLoading } = useMutation(
        (id: string) => AutomationsInfoService.remove(id),
        { onSuccess: () => queryClient.invalidateQueries([key]) }
    );
    return { remove: mutateAsync, removing: isLoading };
};
