import { Link } from 'react-router-dom';

interface BackLinkProps {
    to: string;
    children: string;
}

/** El "‹ Automatizaciones" de arriba del título: vuelve al listado del que sale la pantalla. */
export const BackLink = ({ to, children }: BackLinkProps) => (
    <Link to={to} className="w-fit text-xs font-semibold text-brand-fg no-underline hover:underline">
        ‹ {children}
    </Link>
);
