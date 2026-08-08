import Joi from 'joi'

export const arcaBillingSchema = Joi.object({
    amount: Joi.number().required(),
    submit: Joi.boolean(),
    credentialId: Joi.string().optional(),
})
