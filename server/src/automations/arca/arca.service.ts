import { Types } from 'mongoose';
import { Result } from '@consus/node-core';
import {
    findAutomationCredentialById,
    findAutomationCredentials,
} from '../../automationCredentials/automationCredentials.service';
import { decryptSecretFields, isEncrypted } from '../../core/secretFields';
import { config } from '../../core/config';
import { ConsusAutomationApiError } from '../../core/consusAutomationApi.error';
import { logger } from '../../core/logger';
import { ArcaUser } from './arca.interfaces';

export const ARCA_AUTOMATION = 'arca';
export const ARCA_CREDENTIALS_TYPE = 'billing';

const ACTION = 'ARCA_CREDENTIALS';

const badRequest = (title: string, message: string) => new ConsusAutomationApiError(400, title, message);
const misconfigured = (title: string, message: string) => new ConsusAutomationApiError(500, title, message);

// Loads the stored credentials, either the explicit `credentialId` or the
// user's default arca/billing entry. Each way of not finding them gets its own
// message so the caller knows what to fix.
const loadStoredCredentials = async (
    userId: string,
    credentialId?: string,
): Promise<{ credentials: Record<string, any>; automation: string; type: string }> => {
    if (credentialId) {
        if (!Types.ObjectId.isValid(credentialId)) {
            throw badRequest('Invalid credentialId', `credentialId "${credentialId}" is not a valid id`);
        }
        const doc = await findAutomationCredentialById(credentialId, userId);
        if (!doc) {
            throw new ConsusAutomationApiError(
                404,
                'Arca credentials not found',
                `No credential with id "${credentialId}" exists for this user`,
            );
        }
        if (doc.automation !== ARCA_AUTOMATION) {
            throw badRequest(
                'Credential is not for ARCA',
                `Credential "${credentialId}" belongs to automation "${doc.automation}/${doc.type}", not "${ARCA_AUTOMATION}"`,
            );
        }
        if (!doc.credentials) {
            throw badRequest('Arca credentials are empty', `Credential "${credentialId}" has no credentials saved`);
        }
        return { credentials: doc.credentials, automation: doc.automation, type: doc.type };
    }

    const credentials = await findAutomationCredentials(userId, ARCA_AUTOMATION, ARCA_CREDENTIALS_TYPE);
    if (!credentials) {
        throw badRequest(
            'Arca credentials not found',
            `No ARCA credentials configured for this user (automation "${ARCA_AUTOMATION}", type "${ARCA_CREDENTIALS_TYPE}"). ` +
            'Create them in the credentials section or send a credentialId',
        );
    }
    return { credentials, automation: ARCA_AUTOMATION, type: ARCA_CREDENTIALS_TYPE };
};

const decryptCredentials = async (
    stored: Record<string, any>,
    automation: string,
    type: string,
): Promise<Record<string, any>> => {
    const hasEncryptedValues = JSON.stringify(stored).includes('"enc:v1:');
    if (hasEncryptedValues && !config.encryptionKey) {
        throw misconfigured(
            'ENCRYPTION_KEY not set',
            'The stored ARCA password is encrypted but ENCRYPTION_KEY is not set on the server, so it cannot be decrypted',
        );
    }
    try {
        return await decryptSecretFields(stored, automation, type, 'credentials');
    } catch (error) {
        logger.error('Could not decrypt ARCA credentials', { action: ACTION, error });
        throw misconfigured(
            'Arca credentials could not be decrypted',
            'The stored ARCA password could not be decrypted. ENCRYPTION_KEY probably differs from the one used ' +
            `when the credential was saved; save the credential again (${error.message})`,
        );
    }
};

// Checks the decrypted credentials have the shape the login needs, so a
// misconfiguration fails here with a clear message instead of as a Playwright
// timeout halfway through the ARCA login.
const validateArcaUser = (credentials: Record<string, any>): ArcaUser => {
    const user = credentials?.user;
    if (!user || typeof user !== 'object') {
        throw badRequest(
            'Arca credentials are incomplete',
            `ARCA credentials must contain a "user" object with "cuil" and "password"; found keys: [${Object.keys(credentials ?? {}).join(', ')}]`,
        );
    }

    const cuil = String(user.cuil ?? '').replace(/\D/g, '');
    if (!cuil) {
        throw badRequest('Arca CUIT/CUIL missing', 'ARCA credentials have no "user.cuil"');
    }
    if (cuil.length !== 11) {
        throw badRequest(
            'Arca CUIT/CUIL invalid',
            `ARCA "user.cuil" must have 11 digits, it has ${cuil.length}`,
        );
    }

    const password = user.password;
    if (typeof password !== 'string' || !password) {
        throw badRequest('Arca password missing', 'ARCA credentials have no "user.password"');
    }
    if (isEncrypted(password)) {
        throw misconfigured(
            'Arca password still encrypted',
            'The ARCA password is still encrypted after decryption: the credentials form builder for ' +
            `"${ARCA_AUTOMATION}/${ARCA_CREDENTIALS_TYPE}" does not mark "user.password" as a password field`,
        );
    }

    return { cuil, password };
};

// Credentials are stored with password fields encrypted; decrypt them here,
// at the point where the server actually uses them to log into ARCA.
// Throws ConsusAutomationApiError with a descriptive message on any problem.
export const resolveArcaUser = async (userId: string, credentialId?: string): Promise<ArcaUser> => {
    const { credentials, automation, type } = await loadStoredCredentials(userId, credentialId);
    const decrypted = await decryptCredentials(credentials, automation, type);
    const user = validateArcaUser(decrypted);
    logger.info('ARCA credentials resolved', {
        action: ACTION,
        result: Result.SUCCESS,
        params: { userId, credentialId, cuil: `${user.cuil.slice(0, 2)}*******${user.cuil.slice(-2)}` },
    });
    return user;
};
