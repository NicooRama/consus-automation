import { Document, model, Schema } from 'mongoose';
import { AutomationCredential } from './automationCredentials.interface';

export const AutomationCredentialSchema: Schema = new Schema(
    {
        userId: { type: String, index: true },
        name: { type: String, required: true },
        automation: { type: String },
        type: { type: String },
        credentials: { type: Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

AutomationCredentialSchema.index({ userId: 1, automation: 1, type: 1 });

export const AutomationCredentialModel = model<AutomationCredential & Document>(
    'AutomationCredential',
    AutomationCredentialSchema,
    'automationCredentials'
);
