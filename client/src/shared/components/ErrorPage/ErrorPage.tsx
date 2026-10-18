import { ErrorPage as ConsusErrorPage, PageContainer } from '@consus/react-ui';
import { FallbackProps } from 'react-error-boundary';
import { useNavigate } from 'react-router-dom';

export const ErrorPage = ({ resetErrorBoundary }: FallbackProps) => {
    const navigate = useNavigate();

    const onActionClick = () => {
        navigate('/');
        resetErrorBoundary();
    };

    return (
        <PageContainer className="py-xlg">
            <ConsusErrorPage onClick={onActionClick} />
        </PageContainer>
    );
};
