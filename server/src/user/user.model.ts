import { Document, model, Schema } from 'mongoose';
import { User } from './user.interface';

export const UserSchema: Schema = new Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
            lowercase: true,
            minlength: 3,
        },
        password: { type: String, required: true },
    },
    { timestamps: true }
);

export const UserModel = model<User & Document>('User', UserSchema, 'users');
