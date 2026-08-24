import Joi from 'joi'

// Every field is optional here because the run modal merges the stored
// automation params into the body, and unset fields arrive as empty strings.
// `domain` is checked in the router once stored params have been merged in.
export const hostingerDnsRecordSchema = Joi.object({
    domain: Joi.string().optional().allow(''),
    recordName: Joi.string().optional().allow(''),
    ttl: Joi.number().integer().min(60).max(86400).optional().allow(''),
    ip: Joi.string().ip({ version: ['ipv4'] }).optional().allow(''),
    force: Joi.boolean().optional().allow(''),
    credentialId: Joi.string().optional().allow(''),
})
