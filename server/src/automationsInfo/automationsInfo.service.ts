import { AutomationInfo } from './automationsInfo.interface';
import { AutomationInfoModel } from './automationsInfo.model';
import { Types } from 'mongoose';

export const createAutomationInfo = async (data: AutomationInfo): Promise<AutomationInfo> => {
    const doc = await AutomationInfoModel.create(data);
    return doc.toObject();
};

export const findAutomationInfoById = async (id: string): Promise<AutomationInfo | null> => {
    const doc = await AutomationInfoModel.findById(id);
    return doc ? doc.toObject() : null;
};

export const findAutomationsInfoByUser = async (userId: string): Promise<AutomationInfo[]> => {
    const docs = await AutomationInfoModel.find({ userId });
    return docs.map(d => d.toObject());
};

export const findAutomationParams = async (userId: string, automation: string, type: string): Promise<Record<string, any> | null> => {
    const doc = await AutomationInfoModel.findOne({ userId, automation, type }).lean();
    return doc ? doc.params : null;
};

export const updateAutomationInfo = async (
    id: string,
    data: Partial<AutomationInfo>
): Promise<AutomationInfo | null> => {
    const doc = await AutomationInfoModel.findByIdAndUpdate(id, data, { new: true });
    return doc ? doc.toObject() : null;
};

export const removeAutomationInfo = async (id: string, userId: string): Promise<boolean> => {
    const result = await AutomationInfoModel.findOneAndDelete({ _id: new Types.ObjectId(id), userId });
    return !!result;
};
