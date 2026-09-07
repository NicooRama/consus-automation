import React from 'react';
import styled from 'styled-components';
import { FormFrame, Text } from '@consus/react-ui';
import type { IconInterface } from '@consus/react-ui';

const Wrapper = styled.div`
    display: flex;
    justify-content: center;
    padding: ${({ theme }) => theme.spacing.lg}px ${({ theme }) => theme.spacing.sm}px;

    > * {
        width: 100%;
        max-width: 420px;
    }

    .form-title {
        text-align: center;
    }

    .form-error {
        text-align: center;
    }

    .form-alt {
        text-align: center;

        a {
            color: ${({ theme }) => theme.colors.primary.normal};
        }
    }
`;

export interface AuthenticationFormFrameProps {
    icon: IconInterface;
    title: string;
    error?: string | null;
    children: React.ReactNode;
    /** Rendered under the form: the link to the other authentication page. */
    footer?: React.ReactNode;
}

/** Shared chrome for the sign-in and sign-up forms. */
export const AuthenticationFormFrame = ({ icon, title, error, children, footer }: AuthenticationFormFrameProps) => (
    <Wrapper>
        <FormFrame icon={icon}>
            <Text size="lg" weight="semiBold" className="form-title">
                {title}
            </Text>
            {children}
            {error ? (
                <Text color="error.normal" className="form-error">
                    {error}
                </Text>
            ) : null}
            {footer ? <div className="form-alt">{footer}</div> : null}
        </FormFrame>
    </Wrapper>
);
