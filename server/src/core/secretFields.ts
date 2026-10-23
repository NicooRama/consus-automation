import crypto from 'crypto';
import { config } from './config';
import { FormBuilderField } from '../formBuilders/formBuilders.interface';
import { findFormBuilderByAutomationType } from '../formBuilders/formBuilders.service';

// Password-type form-builder fields are stored encrypted at rest and decrypted
// only when the server consumes them to run an automation. Values are wrapped in
// a self-describing envelope so we can tell ciphertext from plaintext and stay
// backwards-compatible with rows saved before encryption was introduced.

const ALGORITHM = 'aes-256-gcm';
const ENC_PREFIX = 'enc:v1:';
const IV_LENGTH = 12; // 96-bit nonce, recommended for GCM
const AUTH_TAG_LENGTH = 16;

let cachedKey: Buffer | null = null;

const getKey = (): Buffer => {
    if (cachedKey) return cachedKey;
    if (!config.encryptionKey) {
        throw new Error('ENCRYPTION_KEY is not set; cannot encrypt/decrypt secret fields');
    }
    // Derive a fixed 256-bit key from the configured secret of any length.
    cachedKey = crypto.createHash('sha256').update(config.encryptionKey).digest();
    return cachedKey;
};

export const isEncrypted = (value: unknown): value is string =>
    typeof value === 'string' && value.startsWith(ENC_PREFIX);

export const encryptValue = (plain: string): string => {
    if (isEncrypted(plain)) return plain; // already encrypted, don't double-wrap
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
    const ciphertext = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return ENC_PREFIX + Buffer.concat([iv, authTag, ciphertext]).toString('base64');
};

export const decryptValue = (value: string): string => {
    if (!isEncrypted(value)) return value; // legacy plaintext, return as-is
    const payload = Buffer.from(value.slice(ENC_PREFIX.length), 'base64');
    const iv = payload.subarray(0, IV_LENGTH);
    const authTag = payload.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = payload.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
};

// Reads/writes a value at a dot-delimited path (field keys may be nested,
// e.g. 'user.password').
const getNestedValue = (obj: Record<string, any>, path: string): any =>
    path.split('.').reduce((acc, key) => acc?.[key], obj);

const setNestedValue = (obj: Record<string, any>, path: string, value: any): void => {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]] || typeof current[keys[i]] !== 'object') {
            current[keys[i]] = {};
        }
        current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
};

const transformSecretFields = (
    data: Record<string, any>,
    fields: FormBuilderField[],
    transform: (value: string) => string,
): Record<string, any> => {
    const result = JSON.parse(JSON.stringify(data ?? {}));
    for (const field of fields) {
        if (field.inputType !== 'password') continue;
        const raw = getNestedValue(result, field.key);
        if (typeof raw === 'string' && raw.length > 0) {
            setNestedValue(result, field.key, transform(raw));
        }
    }
    return result;
};

// Resolves the form builder for the given automation/type/category and encrypts
// every password field found in `data`. No-ops when there is no matching form
// builder or no password fields.
export const encryptSecretFields = async (
    data: Record<string, any>,
    automation: string,
    type: string,
    category: 'params' | 'credentials',
): Promise<Record<string, any>> => {
    if (!data) return data;
    const formBuilder = await findFormBuilderByAutomationType(automation, type, category);
    if (!formBuilder?.fields?.length) return data;
    return transformSecretFields(data, formBuilder.fields, encryptValue);
};

export const decryptSecretFields = async (
    data: Record<string, any>,
    automation: string,
    type: string,
    category: 'params' | 'credentials',
): Promise<Record<string, any>> => {
    if (!data) return data;
    const formBuilder = await findFormBuilderByAutomationType(automation, type, category);
    if (!formBuilder?.fields?.length) return data;
    return transformSecretFields(data, formBuilder.fields, decryptValue);
};

// Blanks out password fields for client-facing responses (e.g. the edit form),
// so neither plaintext nor ciphertext ever leaves the server. A set secret
// becomes '' — the client shows an empty input meaning "leave blank to keep".
export const stripSecretFields = async (
    data: Record<string, any>,
    automation: string,
    type: string,
    category: 'params' | 'credentials',
): Promise<Record<string, any>> => {
    if (!data) return data;
    const formBuilder = await findFormBuilderByAutomationType(automation, type, category);
    if (!formBuilder?.fields?.length) return data;
    return transformSecretFields(data, formBuilder.fields, () => '');
};

// For updates: encrypt incoming password values, but when a password field comes
// in blank (the edit form never received it), keep the previously stored value so
// an untouched field isn't wiped.
export const mergeSecretFields = async (
    incoming: Record<string, any>,
    existing: Record<string, any> | undefined,
    automation: string,
    type: string,
    category: 'params' | 'credentials',
): Promise<Record<string, any>> => {
    if (!incoming) return incoming;
    const formBuilder = await findFormBuilderByAutomationType(automation, type, category);
    if (!formBuilder?.fields?.length) return incoming;
    const result = JSON.parse(JSON.stringify(incoming));
    for (const field of formBuilder.fields) {
        if (field.inputType !== 'password') continue;
        const incomingVal = getNestedValue(result, field.key);
        if (typeof incomingVal === 'string' && incomingVal.length > 0) {
            setNestedValue(result, field.key, encryptValue(incomingVal));
        } else {
            const existingVal = existing ? getNestedValue(existing, field.key) : undefined;
            setNestedValue(result, field.key, existingVal ?? incomingVal);
        }
    }
    return result;
};
