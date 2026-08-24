import Joi from 'joi';
import { AutomationInfoType, AutomationName } from './automationsInfo.interface';

const automationNames: AutomationName[] = ['velc', 'arca', 'hostinger'];
const automationTypes: AutomationInfoType[] = ['add_billing', 'query_billing', 'money_request', 'update_dns_record'];

export const createAutomationInfoSchema = Joi.object({
    automation: Joi.string().valid(...automationNames).required(),
    type: Joi.string().valid(...automationTypes).required(),
    params: Joi.object().unknown(true).required(),
    credentialId: Joi.string().optional().allow(''),
});

export const updateAutomationInfoSchema = Joi.object({
    automation: Joi.string().valid(...automationNames),
    type: Joi.string().valid(...automationTypes),
    params: Joi.object().unknown(true),
    credentialId: Joi.string().optional().allow(''),
}).min(1);
