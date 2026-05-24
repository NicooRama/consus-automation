export interface CreateArcaBillingParams {
    amount: number;
    submit: boolean;
}

export interface CreateArcaBillingResponseParams {
    success: boolean;
    message?: string;
}

export interface ArcaUser {
    cuil: string;
    password: string;
}