import '@testing-library/jest-dom/extend-expect';

import { TextDecoder, TextEncoder } from 'util';

global.TextEncoder = TextEncoder as any;
global.TextDecoder = TextDecoder as any;

jest.mock("../src/core/config", () => ({
    lang: 'en',
    config: {
        apiUrl: 'http://localhost:4000/consus-automation/api'
    }
}));
