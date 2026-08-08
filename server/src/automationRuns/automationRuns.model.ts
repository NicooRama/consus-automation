import { Document, model, Schema } from 'mongoose';
import { AutomationRun } from './automationRuns.interface';

export const AutomationRunSchema: Schema = new Schema(
    {
        userId: { type: String, index: true },
        automation: { type: String },
        type: { type: String },
        status: { type: String },
        message: { type: String },
        params: { type: Schema.Types.Mixed, default: {} },
        result: { type: Schema.Types.Mixed, default: {} },
        credentialName: { type: String },
        durationMs: { type: Number },
    },
    { timestamps: true }
);

AutomationRunSchema.index({ userId: 1, createdAt: -1 });

export const AutomationRunModel = model<AutomationRun & Document>(
    'AutomationRun',
    AutomationRunSchema,
    'automationRuns'
);
