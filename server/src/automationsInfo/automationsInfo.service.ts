import { AutomationInfo } from './automationsInfo.interface';
import { AutomationInfoModel } from './automationsInfo.model';
import { Types } from 'mongoose';
import { encryptSecretFields, decryptSecretFields } from '../core/secretFields';

export const createAutomationInfo = async (data: AutomationInfo): Promise<AutomationInfo> => {
    const params = await encryptSecretFields(data.params, data.automation, data.type, 'params');
    const doc = await AutomationInfoModel.create({ ...data, params });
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

// Used by schedulers: every stored automation of a given kind, across users.
// Params come back as stored (password fields still encrypted) — decrypt them
// before handing them to an automation.
export const findAutomationsInfoByType = async (
    automation: string,
    type: string,
): Promise<AutomationInfo[]> => {
    const docs = await AutomationInfoModel.find({ automation, type }).lean();
    return docs as unknown as AutomationInfo[];
};

// Used by the automations to run: decrypts password params for actual use.
export const findAutomationParams = async (userId: string, automation: string, type: string): Promise<Record<string, any> | null> => {
    const doc = await AutomationInfoModel.findOne({ userId, automation, type }).lean();
    if (!doc) return null;
    return decryptSecretFields(doc.params, automation, type, 'params');
};

export const updateAutomationInfo = async (
    id: string,
    data: Partial<AutomationInfo>
): Promise<AutomationInfo | null> => {
    const patch: Partial<AutomationInfo> = { ...data };
    if (patch.params) {
        let { automation, type } = patch;
        if (!automation || !type) {
            const existing = await AutomationInfoModel.findById(id).lean();
            automation = automation ?? existing?.automation;
            type = type ?? existing?.type;
        }
        if (automation && type) {
            patch.params = await encryptSecretFields(patch.params, automation, type, 'params');
        }
    }
    const doc = await AutomationInfoModel.findByIdAndUpdate(id, patch, { new: true });
    return doc ? doc.toObject() : null;
};

export const removeAutomationInfo = async (id: string, userId: string): Promise<boolean> => {
    const result = await AutomationInfoModel.findOneAndDelete({ _id: new Types.ObjectId(id), userId });
    return !!result;
};
