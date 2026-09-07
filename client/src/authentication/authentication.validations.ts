import * as Yup from 'yup';
import { authenticationMessages } from './authentication.messages';

const { validations } = authenticationMessages;

const username = Yup.string()
    .trim()
    .min(3, validations.usernameMin)
    .required(validations.usernameRequired);

const password = Yup.string()
    .min(6, validations.passwordMin)
    .required(validations.passwordRequired);

export const signInValidationSchema = Yup.object().shape({ username, password });

export const signUpValidationSchema = Yup.object().shape({
    username,
    password,
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], validations.confirmPasswordMatch)
        .required(validations.passwordRequired),
});
