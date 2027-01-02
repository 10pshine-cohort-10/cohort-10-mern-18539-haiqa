import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'node:util';

// jsdom does not include these, but React Router needs them
Object.assign(globalThis, { TextEncoder, TextDecoder });
