export type SendType =
    | 'payo_usd'
    | 'usdt'
    | 'wise'
    | 'international_transfer'
    | 'cash_usd'
    | 'cash_eur'
    | 'cash_ars'
    | 'cash_reals'
    | 'transfer_ars'
    | 'paypal'
    | 'zelle'


export type ReceiveType =
    | 'payo_usd'
    | 'usdt'
    | 'wise'
    | 'international_transfer'
    | 'cash_usd'
    | 'cash_eur'
    | 'cash_ars'
    | 'cash_reals'
    | 'transfer_ars';

export interface CreateVelcRequestParams {
    receiveAmount: number;
    receiveType: ReceiveType;
    name: string;
    mail: string;
    phone: string;
    time: string;
    submit: boolean;
}

export interface CreateVelcRequestResult {
    success: boolean;
    message?: string;
    confirmationUrl?: string;
}
