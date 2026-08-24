import Joi from 'joi';
import { AutomationName, FormBuilderType } from '../automationsInfo/automationsInfo.interface';
import { FieldInputType, FormBuilderCategory } from './formBuilders.interface';

const automationNames: AutomationName[] = ['velc', 'arca', 'hostinger'];
// Accepts both fine automation types (params) and coarse credential types
// (credentials category).
const formBuilderTypes: FormBuilderType[] = ['add_billing', 'query_billing', 'money_request', 'update_dns_record', 'billing', 'dns'];
const fieldInputTypes: FieldInputType[] = ['text', 'password', 'number', 'email', 'options', 'boolean'];
const formBuilderCategories: FormBuilderCategory[] = ['params', 'credentials'];

const optionSchema = Joi.object({
    value: Joi.string().required(),
    label: Joi.string().required(),
});

const fieldSchema = Joi.object({
    key: Joi.string().required(),
    label: Joi.string().required(),
    inputType: Joi.string().valid(...fieldInputTypes).required(),
    required: Joi.boolean().required(),
    placeholder: Joi.string().optional().allow(''),
    runtime: Joi.boolean().optional(),
    options: Joi.array().items(optionSchema).optional(),
});

export const createFormBuilderSchema = Joi.object({
    automation: Joi.string().valid(...automationNames).required(),
    type: Joi.string().valid(...formBuilderTypes).required(),
    category: Joi.string().valid(...formBuilderCategories).optional().default('params'),
    fields: Joi.array().items(fieldSchema).min(1).required(),
});

export const updateFormBuilderSchema = Joi.object({
    automation: Joi.string().valid(...automationNames),
    type: Joi.string().valid(...formBuilderTypes),
    category: Joi.string().valid(...formBuilderCategories),
    fields: Joi.array().items(fieldSchema).min(1),
}).min(1);
