import { resolveArcaUser } from '../arca.service';
import {
    findAutomationCredentialById,
    findAutomationCredentials,
} from '../../../automationCredentials/automationCredentials.service';
import { decryptSecretFields } from '../../../core/secretFields';
import { config } from '../../../core/config';

jest.mock('../../../automationCredentials/automationCredentials.service');
jest.mock('../../../core/secretFields', () => ({
    ...jest.requireActual('../../../core/secretFields'),
    decryptSecretFields: jest.fn(),
}));

const mockFindById = findAutomationCredentialById as jest.Mock;
const mockFindDefault = findAutomationCredentials as jest.Mock;
const mockDecrypt = decryptSecretFields as jest.Mock;

const USER_ID = 'user-1';
const CREDENTIAL_ID = '64b7f0c2a1b2c3d4e5f60718';

const expectError = async (promise: Promise<unknown>, status: number, message: RegExp) => {
    await expect(promise).rejects.toMatchObject({ status, friendlyMessage: expect.stringMatching(message) });
};

describe('resolveArcaUser', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        config.encryptionKey = 'test-key';
        mockDecrypt.mockImplementation(async (data) => data);
    });

    it('returns the user with a normalized CUIT', async () => {
        mockFindDefault.mockResolvedValue({ user: { cuil: '20-12345678-9', password: 'secret' } });
        await expect(resolveArcaUser(USER_ID)).resolves.toEqual({ cuil: '20123456789', password: 'secret' });
    });

    it('fails when the user has no default ARCA credentials', async () => {
        mockFindDefault.mockResolvedValue(null);
        await expectError(resolveArcaUser(USER_ID), 400, /No ARCA credentials configured/);
    });

    it('fails on a malformed credentialId', async () => {
        await expectError(resolveArcaUser(USER_ID, 'not-an-id'), 400, /not a valid id/);
    });

    it('fails when the credentialId does not exist', async () => {
        mockFindById.mockResolvedValue(null);
        await expectError(resolveArcaUser(USER_ID, CREDENTIAL_ID), 404, /No credential with id/);
    });

    it('fails when the credential belongs to another automation', async () => {
        mockFindById.mockResolvedValue({ automation: 'hostinger', type: 'dns', credentials: { apiToken: 'x' } });
        await expectError(resolveArcaUser(USER_ID, CREDENTIAL_ID), 400, /belongs to automation "hostinger\/dns"/);
    });

    it('fails when the password is encrypted and ENCRYPTION_KEY is missing', async () => {
        config.encryptionKey = undefined;
        mockFindDefault.mockResolvedValue({ user: { cuil: '20123456789', password: 'enc:v1:abc' } });
        await expectError(resolveArcaUser(USER_ID), 500, /ENCRYPTION_KEY is not set/);
    });

    it('fails when decryption throws (wrong ENCRYPTION_KEY)', async () => {
        mockFindDefault.mockResolvedValue({ user: { cuil: '20123456789', password: 'enc:v1:abc' } });
        mockDecrypt.mockRejectedValue(new Error('Unsupported state or unable to authenticate data'));
        await expectError(resolveArcaUser(USER_ID), 500, /could not be decrypted/);
    });

    it('fails when the password is still encrypted after decryption', async () => {
        mockFindDefault.mockResolvedValue({ user: { cuil: '20123456789', password: 'enc:v1:abc' } });
        await expectError(resolveArcaUser(USER_ID), 500, /still encrypted/);
    });

    it('fails when the user object is missing', async () => {
        mockFindDefault.mockResolvedValue({ cuil: '20123456789', password: 'x' });
        await expectError(resolveArcaUser(USER_ID), 400, /"user" object/);
    });

    it('fails when the CUIT does not have 11 digits', async () => {
        mockFindDefault.mockResolvedValue({ user: { cuil: '1234', password: 'x' } });
        await expectError(resolveArcaUser(USER_ID), 400, /11 digits/);
    });

    it('fails when the password is missing', async () => {
        mockFindDefault.mockResolvedValue({ user: { cuil: '20123456789' } });
        await expectError(resolveArcaUser(USER_ID), 400, /no "user.password"/);
    });
});
