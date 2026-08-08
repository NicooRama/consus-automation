// Stub the form-builder lookup so the field-level helpers don't touch Mongo.
const mockFindFormBuilder = jest.fn();
jest.mock('../formBuilders/formBuilders.service', () => ({
    findFormBuilderByAutomationType: (...args: any[]) => mockFindFormBuilder(...args),
}));

const CREDENTIAL_FIELDS = {
    fields: [
        { key: 'user.cuil', label: 'CUIL', inputType: 'text', required: true },
        { key: 'user.password', label: 'Password', inputType: 'password', required: true },
    ],
};

describe('secretFields value encryption', () => {
    let encryptValue: (plain: string) => string;
    let decryptValue: (value: string) => string;

    beforeAll(() => {
        process.env.ENCRYPTION_KEY = 'unit-test-encryption-secret';
        // Require after the env var is set so config picks it up at load time.
        ({ encryptValue, decryptValue } = require('./secretFields'));
    });

    it('round-trips a value through encrypt/decrypt', () => {
        const plain = 'super-secret-password';
        const encrypted = encryptValue(plain);
        expect(encrypted).not.toBe(plain);
        expect(encrypted.startsWith('enc:v1:')).toBe(true);
        expect(decryptValue(encrypted)).toBe(plain);
    });

    it('produces different ciphertext each call (random IV) but decrypts to the same value', () => {
        const plain = 'repeatable';
        const a = encryptValue(plain);
        const b = encryptValue(plain);
        expect(a).not.toBe(b);
        expect(decryptValue(a)).toBe(plain);
        expect(decryptValue(b)).toBe(plain);
    });

    it('is idempotent: does not re-encrypt an already-encrypted value', () => {
        const encrypted = encryptValue('once');
        expect(encryptValue(encrypted)).toBe(encrypted);
    });

    it('passes through legacy plaintext on decrypt', () => {
        expect(decryptValue('legacy-plaintext')).toBe('legacy-plaintext');
    });

    it('fails to decrypt if the ciphertext is tampered with', () => {
        const encrypted = encryptValue('tamper-me');
        const tampered = encrypted.slice(0, -4) + 'AAAA';
        expect(() => decryptValue(tampered)).toThrow();
    });
});

describe('secretFields field helpers', () => {
    let encryptValue: (plain: string) => string;
    let decryptValue: (value: string) => string;
    let stripSecretFields: (...a: any[]) => Promise<any>;
    let mergeSecretFields: (...a: any[]) => Promise<any>;

    beforeAll(() => {
        process.env.ENCRYPTION_KEY = 'unit-test-encryption-secret';
        ({ encryptValue, decryptValue, stripSecretFields, mergeSecretFields } = require('./secretFields'));
    });

    beforeEach(() => {
        mockFindFormBuilder.mockReset();
        mockFindFormBuilder.mockResolvedValue(CREDENTIAL_FIELDS);
    });

    it('strips password fields to empty while keeping other fields', async () => {
        const stored = { user: { cuil: '20-111-3', password: encryptValue('secret') } };
        const result = await stripSecretFields(stored, 'arca', 'billing', 'credentials');
        expect(result.user.cuil).toBe('20-111-3');
        expect(result.user.password).toBe('');
    });

    it('keeps the stored secret when an update leaves the password blank', async () => {
        const stored = { user: { cuil: '20-111-3', password: encryptValue('old-secret') } };
        const incoming = { user: { cuil: '20-999-9', password: '' } };
        const merged = await mergeSecretFields(incoming, stored, 'arca', 'billing', 'credentials');
        expect(merged.user.cuil).toBe('20-999-9'); // non-secret change applied
        expect(merged.user.password).toBe(stored.user.password); // secret preserved
        expect(decryptValue(merged.user.password)).toBe('old-secret');
    });

    it('encrypts a newly provided password on update', async () => {
        const stored = { user: { cuil: '20-111-3', password: encryptValue('old-secret') } };
        const incoming = { user: { cuil: '20-111-3', password: 'new-secret' } };
        const merged = await mergeSecretFields(incoming, stored, 'arca', 'billing', 'credentials');
        expect(merged.user.password.startsWith('enc:v1:')).toBe(true);
        expect(decryptValue(merged.user.password)).toBe('new-secret');
    });
});
