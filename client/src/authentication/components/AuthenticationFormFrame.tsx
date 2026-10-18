import React from 'react';
import { FormFrame, Heading, PageContainer, Text } from '@consus/react-ui';
import type { IconInterface } from '@consus/react-ui';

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
    <PageContainer className="flex flex-1 items-center justify-center py-x1">
        <FormFrame icon={icon} className="w-full max-w-[420px] gap-md">
            <Heading level={1} size="lg" align="center">
                {title}
            </Heading>
            {/* FormFrame centra el texto (por el icono y el título): los labels van a la izquierda. */}
            <div className="text-left">{children}</div>
            {error ? (
                <Text intent="danger" align="center" role="alert">
                    {error}
                </Text>
            ) : null}
            {footer ? (
                <Text size="sm" align="center" className="[&_a]:font-semibold [&_a]:text-brand-fg">
                    {footer}
                </Text>
            ) : null}
        </FormFrame>
    </PageContainer>
);
