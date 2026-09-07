export interface User {
    username: string;
    /** bcrypt hash — never the plaintext password */
    password: string;
}

/** The user as it travels outside the server: never carries the password hash. */
export interface PublicUser {
    _id: string;
    username: string;
}
