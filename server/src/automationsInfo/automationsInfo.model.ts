import { Document, model, Schema } from 'mongoose';
import { AutomationInfo } from './automationsInfo.interface';

export const AutomationInfoSchema: Schema = new Schema(
    {
        userId: { type: String, index: true },
        automation: { type: String },
        type: { type: String },
        params: { type: Schema.Types.Mixed, default: {} },
        credentialId: { type: String },
    },
    { timestamps: true }
);

AutomationInfoSchema.index({ userId: 1, automation: 1, type: 1 });

export const AutomationInfoModel = model<AutomationInfo & Document>(
    'AutomationInfo',
    AutomationInfoSchema,
    'automationsInfo'
);
