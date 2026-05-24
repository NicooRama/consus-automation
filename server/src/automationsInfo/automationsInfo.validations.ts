import Joi from 'joi';
import { AutomationInfoType, AutomationName } from './automationsInfo.interface';

const automationNames: AutomationName[] = ['velc', 'arca'];
const automationTypes: AutomationInfoType[] = ['billing', 'money_request'];

export const createAutomationInfoSchema = Joi.object({
    automation: Joi.string().valid(...automationNames).required(),
    type: Joi.string().valid(...automationTypes).required(),
    params: Joi.object().unknown(true).required(),
});

export const updateAutomationInfoSchema = Joi.object({
    automation: Joi.string().valid(...automationNames),
    type: Joi.string().valid(...automationTypes),
    params: Joi.object().unknown(true),
}).min(1);
