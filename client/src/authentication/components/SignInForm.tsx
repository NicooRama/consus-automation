import React from 'react';
import { Form, Formik } from 'formik';
import { FormContainer, FormInput, SubmitButton } from '@consus/react-forms';
import { icons } from '@consus/react-ui';
import { Link } from 'react-router-dom';
import { AuthenticationFormFrame } from './AuthenticationFormFrame';
import { authenticationMessages } from '../authentication.messages';
import { signInValidationSchema } from '../authentication.validations';
import { Credentials } from '../authentication.interface';

const { signIn: messages, fields } = authenticationMessages;

export interface SignInFormProps {
    onSubmit: (values: Credentials) => Promise<void>;
    error?: string | null;
}

export const SignInForm = ({ onSubmit, error }: SignInFormProps) => (
    <Formik<Credentials>
        initialValues={{ username: '', password: '' }}
        validationSchema={signInValidationSchema}
        onSubmit={async (values, { setSubmitting }) => {
            await onSubmit(values);
            setSubmitting(false);
        }}
    >
        <AuthenticationFormFrame
            icon={icons.user}
            title={messages.title}
            error={error}
            footer={
                <>
                    {messages.alt} <Link to="/registrarse">{messages.altLink}</Link>
                </>
            }
        >
            <Form>
                <FormContainer>
                    <FormInput name="username" label={fields.username} autoComplete="username" maxLength={100} />
                    <FormInput
                        name="password"
                        label={fields.password}
                        type="password"
                        autoComplete="current-password"
                        maxLength={64}
                    />
                    <SubmitButton intent="brand" fullWidth>{messages.submit}</SubmitButton>
                </FormContainer>
            </Form>
        </AuthenticationFormFrame>
    </Formik>
);
