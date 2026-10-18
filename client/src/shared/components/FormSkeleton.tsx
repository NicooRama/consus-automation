import { SkeletonSquare, SkeletonText } from '@consus/react-ui';

/** Lo que se ve mientras carga la entidad que edita un formulario. */
export const FormSkeleton = () => (
    <div className="flex w-full max-w-[720px] flex-col gap-lg py-xlg mx-auto">
        <SkeletonText size="lg" width="40%" />
        <SkeletonSquare width="100%" height={360} />
    </div>
);
