import Joi from 'joi';
import { AutomationName, AutomationInfoType } from '../automationsInfo/automationsInfo.interface';
import { FieldInputType } from './formBuilders.interface';

const automationNames: AutomationName[] = ['velc', 'arca'];
const automationTypes: AutomationInfoType[] = ['billing', 'money_request'];
const fieldInputTypes: FieldInputType[] = ['text', 'password', 'number', 'email'];

const fieldSchema = Joi.object({
    key: Joi.string().required(),
    label: Joi.string().required(),
    inputType: Joi.string().valid(...fieldInputTypes).required(),
    required: Joi.boolean().required(),
    placeholder: Joi.string().optional().allow(''),
});

export const createFormBuilderSchema = Joi.object({
    automation: Joi.string().valid(...automationNames).required(),
    type: Joi.string().valid(...automationTypes).required(),
    fields: Joi.array().items(fieldSchema).min(1).required(),
});

export const updateFormBuilderSchema = Joi.object({
    automation: Joi.string().valid(...automationNames),
    type: Joi.string().valid(...automationTypes),
    fields: Joi.array().items(fieldSchema).min(1),
}).min(1);
