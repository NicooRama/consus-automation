import Joi from 'joi';
import { AutomationName, AutomationCredentialType } from '../automationsInfo/automationsInfo.interface';

const automationNames: AutomationName[] = ['velc', 'arca', 'hostinger'];
const automationTypes: AutomationCredentialType[] = ['billing', 'money_request', 'dns'];

export const createAutomationCredentialSchema = Joi.object({
    name: Joi.string().required(),
    automation: Joi.string().valid(...automationNames).required(),
    type: Joi.string().valid(...automationTypes).required(),
    credentials: Joi.object().unknown(true).required(),
});

export const updateAutomationCredentialSchema = Joi.object({
    name: Joi.string(),
    automation: Joi.string().valid(...automationNames),
    type: Joi.string().valid(...automationTypes),
    credentials: Joi.object().unknown(true),
}).min(1);
