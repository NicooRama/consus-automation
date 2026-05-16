import { Document, model, Schema } from 'mongoose';

export interface ApiKey {
    key: string;
    userId: string;
    username: string;
    isActive: boolean;
}

export const ApiKeySchema: Schema = new Schema(
    {
        key: { type: String, required: true, unique: true, index: true },
        userId: { type: String, required: true, index: true },
        username: { type: String, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

ApiKeySchema.index({ userId: 1, isActive: 1 });

export const ApiKeyModel = model<ApiKey & Document>('ApiKey', ApiKeySchema, 'apiKeys');
