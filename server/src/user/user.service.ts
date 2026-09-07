import bcrypt from 'bcryptjs';
import { PublicUser } from './user.interface';
import { UserModel } from './user.model';

const SALT_ROUNDS = 12;

/** Usernames are stored lowercase so lookups are case-insensitive. */
export const normalizeUsername = (username: string): string => username.trim().toLowerCase();

export const hashPassword = (plain: string): Promise<string> => bcrypt.hash(plain, SALT_ROUNDS);

export const verifyPassword = (plain: string, hash: string): Promise<boolean> =>
    bcrypt.compare(plain, hash);

export const findUserByUsername = async (username: string) =>
    UserModel.findOne({ username: normalizeUsername(username) });

export const existsUsername = async (username: string): Promise<boolean> => {
    const existing = await UserModel.findOne({ username: normalizeUsername(username) }).lean();
    return !!existing;
};

export const createUser = async (username: string, password: string): Promise<PublicUser> => {
    const doc = await UserModel.create({
        username: normalizeUsername(username),
        password: await hashPassword(password),
    });
    return toPublicUser(doc);
};

export const toPublicUser = (doc: { _id: any; username: string }): PublicUser => ({
    _id: String(doc._id),
    username: doc.username,
});
