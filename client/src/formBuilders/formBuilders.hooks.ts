import { useMutation, useQuery, useQueryClient } from 'react-query';
import { FormBuildersService } from './formBuilders.service';
import { FormBuilder, FormBuilderPayload } from './formBuilders.interface';

const QUERY_KEY = 'formBuilders';

export const useFormBuilders = (): [FormBuilder[], boolean] => {
    const { data, isLoading } = useQuery(QUERY_KEY, FormBuildersService.all);
    return [data ?? [], isLoading];
};

export const useFormBuilder = (id?: string): [FormBuilder | undefined, boolean] => {
    const { data, isLoading } = useQuery(
        [QUERY_KEY, id],
        () => FormBuildersService.find(id!),
        { enabled: !!id }
    );
    return [data, isLoading];
};

export const useFormBuilderByAutomationType = (
    automation?: string,
    type?: string,
    category: string = 'params',
): [FormBuilder | null | undefined, boolean] => {
    const { data, isLoading } = useQuery(
        [QUERY_KEY, automation, type, category],
        () => FormBuildersService.findByAutomationType(automation!, type!, category),
        { enabled: !!automation && !!type }
    );
    return [data, isLoading];
};

export const useSaveFormBuilder = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation(
        async ({ id, data }: { id?: string; data: FormBuilderPayload }) => {
            if (id) {
                return FormBuildersService.update(id, data);
            }
            return FormBuildersService.create(data);
        },
        {
            onSuccess: () => {
                queryClient.invalidateQueries(QUERY_KEY);
            },
        }
    );

    return { save: mutation.mutateAsync, saving: mutation.isLoading };
};

export const useRemoveFormBuilder = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation(FormBuildersService.remove, {
        onSuccess: () => {
            queryClient.invalidateQueries(QUERY_KEY);
        },
    });

    return { remove: mutation.mutateAsync, removing: mutation.isLoading };
};
