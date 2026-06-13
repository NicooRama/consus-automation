export interface CreateArcaBillingParams {
    amount: number;
    submit: boolean;
}

export interface CreateArcaBillingResponseParams {
    success: boolean;
    message?: string;
}

export interface QueryArcaBillingResponseParams {
    amount: number;
}

export interface ArcaUser {
    cuil: string;
    password: string;
}
