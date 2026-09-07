import Joi from 'joi';

export const loginSchema = Joi.object({
    username: Joi.string().trim().min(3).required(),
    password: Joi.string().min(6).required(),
});

export const registerSchema = Joi.object({
    username: Joi.string().trim().min(3).required(),
    password: Joi.string().min(6).required(),
    // Optional: the client checks it too, but the server is the one that decides.
    confirmPassword: Joi.string().valid(Joi.ref('password')).messages({
        'any.only': 'Passwords do not match',
    }),
});
