import * as jwt from 'jsonwebtoken';
import { ApiError } from '@consus/node-core';
import { constants } from 'http2';
import { config } from '../core/config';
import { PublicUser } from '../user/user.interface';
import { createUser, existsUsername, findUserByUsername, toPublicUser, verifyPassword } from '../user/user.service';

export const TOKEN_EXPIRES_IN = '7d';

export interface AuthResult {
    token: string;
    user: PublicUser;
}

const getJwtSecret = (): string => {
    if (!config.jwtSecret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return config.jwtSecret;
};

/**
 * The payload shape node-core's `validateToken` puts straight on `req.user`,
 * so downstream middlewares (`addUserToBody`, `addUserIdToQuery`) keep working.
 */
export const signToken = (user: PublicUser): string =>
    jwt.sign({ _id: user._id, username: user.username }, getJwtSecret(), {
        expiresIn: TOKEN_EXPIRES_IN,
    });

export const register = async (username: string, password: string): Promise<AuthResult> => {
    if (await existsUsername(username)) {
        throw new ApiError(constants.HTTP_STATUS_CONFLICT, 'Conflict', 'That username is already taken');
    }
    const user = await createUser(username, password);
    return { token: signToken(user), user };
};

export const login = async (username: string, password: string): Promise<AuthResult> => {
    const doc = await findUserByUsername(username);
    // Same generic response whether the user is missing or the password is wrong.
    if (!doc || !(await verifyPassword(password, doc.password))) {
        throw new ApiError(constants.HTTP_STATUS_UNAUTHORIZED, 'Unauthorized', 'Invalid username or password');
    }
    const user = toPublicUser(doc);
    return { token: signToken(user), user };
};
