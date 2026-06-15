import '@testing-library/jest-dom/extend-expect';

import { TextDecoder, TextEncoder } from 'util';

global.TextEncoder = TextEncoder as any;
global.TextDecoder = TextDecoder as any;

global.IntersectionObserver = class IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds = [0];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] { return []; }
} as any;
jest.mock("./src/core/config", () => ({
    config: {
        authenticationApiUrl: 'localhost:8090'
    }
}))
