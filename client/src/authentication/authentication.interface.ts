export interface AuthUser {
    _id: string;
    username: string;
}

export interface Credentials {
    username: string;
    password: string;
}

export interface SignUpValues extends Credentials {
    confirmPassword: string;
}

/** What the API answers on /auth/login and /auth/register. */
export interface Session {
    token: string;
    user: AuthUser;
}
