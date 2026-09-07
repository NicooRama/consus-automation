import { Router } from 'express';
import { validateBody } from '@consus/node-core';
import { authController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.validations';
import { validateAuthOrApiKey } from './auth.middleware';

export const authRouter = Router();

authRouter.post('/register', [validateBody(registerSchema)], authController.register);
authRouter.post('/login', [validateBody(loginSchema)], authController.login);
authRouter.get('/me', [validateAuthOrApiKey], authController.me);
