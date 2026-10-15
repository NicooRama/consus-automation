export interface CreateArcaBillingParams {
    amount: number;
    submit: boolean;
}

export interface CreateArcaBillingResponseParams {
    success: boolean;
    message?: string;
}

export interface QueryArcaBillingResponseParams {
    success: boolean;
    amount: number;
    message?: string;
}

export interface ArcaUser {
    cuil: string;
    password: string;
}
