import { Document, model, Schema } from 'mongoose';
import { FormBuilder } from './formBuilders.interface';

const FormBuilderFieldSchema = new Schema(
    {
        key: { type: String, required: true },
        label: { type: String, required: true },
        inputType: { type: String, required: true },
        required: { type: Boolean, default: false },
        placeholder: { type: String },
    },
    { _id: false }
);

export const FormBuilderSchema: Schema = new Schema(
    {
        automation: { type: String, required: true },
        type: { type: String, required: true },
        fields: { type: [FormBuilderFieldSchema], default: [] },
    },
    { timestamps: true }
);

FormBuilderSchema.index({ automation: 1, type: 1 }, { unique: true });

export const FormBuilderModel = model<FormBuilder & Document>(
    'FormBuilder',
    FormBuilderSchema,
    'formBuilders'
);
