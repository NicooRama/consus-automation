import Joi from 'joi'
import {ReceiveType} from "./velc.interfaces";

const receiveTypes: ReceiveType[] = [
    'payo_usd',
    'usdt',
    'wise',
    'international_transfer',
    'cash_usd',
    'cash_eur',
    'cash_ars',
    'cash_reals',
    'transfer_ars',
];

export const velcRequestSchema = Joi.object({
    receiveAmount: Joi.number().required(),
    receiveType: Joi.string().valid(...receiveTypes).required(),
    name: Joi.string().required(),
    mail: Joi.string().required(),
    phone: Joi.string().length(10).required(),
    time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).required(), //Format: HH:mm
    submit: Joi.boolean().required(),
})
