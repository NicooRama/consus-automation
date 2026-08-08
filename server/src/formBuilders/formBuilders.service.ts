import { FormBuilder } from './formBuilders.interface';
import { FormBuilderModel } from './formBuilders.model';

export const createFormBuilder = async (data: FormBuilder): Promise<FormBuilder> => {
    const doc = await FormBuilderModel.create(data);
    return doc.toObject();
};

export const findAllFormBuilders = async (): Promise<FormBuilder[]> => {
    const docs = await FormBuilderModel.find();
    return docs.map((d) => d.toObject());
};

export const findFormBuilderById = async (id: string): Promise<FormBuilder | null> => {
    const doc = await FormBuilderModel.findById(id);
    return doc ? doc.toObject() : null;
};

export const findFormBuilderByAutomationType = async (
    automation: string,
    type: string,
    category: string = 'params',
): Promise<FormBuilder | null> => {
    const doc = await FormBuilderModel.findOne({ automation, type, category }).lean();
    return doc as FormBuilder | null;
};

export const updateFormBuilder = async (
    id: string,
    data: Partial<FormBuilder>
): Promise<FormBuilder | null> => {
    const doc = await FormBuilderModel.findByIdAndUpdate(id, data, { new: true });
    return doc ? doc.toObject() : null;
};

export const removeFormBuilder = async (id: string): Promise<boolean> => {
    const result = await FormBuilderModel.findByIdAndDelete(id);
    return !!result;
};
