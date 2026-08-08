import { Types } from 'mongoose';
import { AutomationCredential } from './automationCredentials.interface';
import { AutomationCredentialModel } from './automationCredentials.model';
import { encryptSecretFields, mergeSecretFields } from '../core/secretFields';

export const createAutomationCredential = async (data: AutomationCredential): Promise<AutomationCredential> => {
    const credentials = await encryptSecretFields(data.credentials, data.automation, data.type, 'credentials');
    const doc = await AutomationCredentialModel.create({ ...data, credentials });
    return doc.toObject();
};

export const findAutomationCredentialsByUser = async (userId: string): Promise<AutomationCredential[]> => {
    const docs = await AutomationCredentialModel.find({ userId });
    return docs.map(d => d.toObject());
};

export const findAutomationCredentialById = async (id: string, userId: string): Promise<AutomationCredential | null> => {
    const doc = await AutomationCredentialModel.findOne({ _id: new Types.ObjectId(id), userId });
    return doc ? doc.toObject() : null;
};

export const findAutomationCredentials = async (
    userId: string,
    automation: string,
    type: string,
): Promise<Record<string, any> | null> => {
    const doc = await AutomationCredentialModel.findOne({ userId, automation, type }).lean();
    return doc ? doc.credentials : null;
};

export const updateAutomationCredential = async (
    id: string,
    data: Partial<AutomationCredential>,
): Promise<AutomationCredential | null> => {
    const patch: Partial<AutomationCredential> = { ...data };
    if (patch.credentials) {
        // The edit form never receives password fields, so a blank one means
        // "keep the stored secret". mergeSecretFields preserves it; the existing
        // doc also supplies automation/type when a partial update omits them.
        const existing = await AutomationCredentialModel.findById(id).lean();
        const automation = patch.automation ?? existing?.automation;
        const type = patch.type ?? existing?.type;
        if (automation && type) {
            patch.credentials = await mergeSecretFields(
                patch.credentials,
                existing?.credentials,
                automation,
                type,
                'credentials',
            );
        }
    }
    const doc = await AutomationCredentialModel.findByIdAndUpdate(id, patch, { new: true });
    return doc ? doc.toObject() : null;
};

export const removeAutomationCredential = async (id: string, userId: string): Promise<boolean> => {
    const result = await AutomationCredentialModel.findOneAndDelete({ _id: new Types.ObjectId(id), userId });
    return !!result;
};
