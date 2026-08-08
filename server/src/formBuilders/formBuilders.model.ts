import { Document, model, Schema } from 'mongoose';
import { FormBuilder } from './formBuilders.interface';

const FieldOptionSchema = new Schema(
    {
        value: { type: String, required: true },
        label: { type: String, required: true },
    },
    { _id: false }
);

const FormBuilderFieldSchema = new Schema(
    {
        key: { type: String, required: true },
        label: { type: String, required: true },
        inputType: { type: String, required: true },
        required: { type: Boolean, default: false },
        placeholder: { type: String },
        runtime: { type: Boolean, default: false },
        options: { type: [FieldOptionSchema], default: undefined },
    },
    { _id: false }
);

export const FormBuilderSchema: Schema = new Schema(
    {
        automation: { type: String, required: true },
        type: { type: String, required: true },
        category: { type: String, required: true, default: 'params' },
        fields: { type: [FormBuilderFieldSchema], default: [] },
    },
    { timestamps: true }
);

FormBuilderSchema.index({ automation: 1, type: 1, category: 1 }, { unique: true });

export const FormBuilderModel = model<FormBuilder & Document>(
    'FormBuilder',
    FormBuilderSchema,
    'formBuilders'
);
