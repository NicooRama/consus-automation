import React from 'react';
import { Form, Formik } from 'formik';
import { FormContainer, FormInput, SubmitButton } from '@consus/react-forms';
import { icons } from '@consus/react-ui';
import { Link } from 'react-router-dom';
import { AuthenticationFormFrame } from './AuthenticationFormFrame';
import { authenticationMessages } from '../authentication.messages';
import { signUpValidationSchema } from '../authentication.validations';
import { SignUpValues } from '../authentication.interface';

const { signUp: messages, fields } = authenticationMessages;

export interface SignUpFormProps {
    onSubmit: (values: SignUpValues) => Promise<void>;
    error?: string | null;
}

export const SignUpForm = ({ onSubmit, error }: SignUpFormProps) => (
    <Formik<SignUpValues>
        initialValues={{ username: '', password: '', confirmPassword: '' }}
        validationSchema={signUpValidationSchema}
        onSubmit={async (values, { setSubmitting }) => {
            await onSubmit(values);
            setSubmitting(false);
        }}
    >
        <AuthenticationFormFrame
            icon={icons.signUp}
            title={messages.title}
            error={error}
            footer={
                <>
                    {messages.alt} <Link to="/ingresar">{messages.altLink}</Link>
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
                        autoComplete="new-password"
                        maxLength={64}
                    />
                    <FormInput
                        name="confirmPassword"
                        label={fields.confirmPassword}
                        type="password"
                        autoComplete="new-password"
                        maxLength={64}
                    />
                    <SubmitButton intent="brand" fullWidth>{messages.submit}</SubmitButton>
                </FormContainer>
            </Form>
        </AuthenticationFormFrame>
    </Formik>
);
