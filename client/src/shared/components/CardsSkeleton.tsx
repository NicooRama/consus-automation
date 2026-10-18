import { AutoGrid, SkeletonSquare } from '@consus/react-ui';

/** Lo que se ve mientras carga un listado de tarjetas: la grilla con su forma. */
export const CardsSkeleton = ({ count = 6, height = 140 }: { count?: number; height?: number }) => (
    <AutoGrid minItemWidth={320}>
        {Array.from({ length: count }, (_, index) => (
            <SkeletonSquare key={index} width="100%" height={height} />
        ))}
    </AutoGrid>
);
