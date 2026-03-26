export { mockTransport } from './mock';
export { httpLocalTransport } from './http-local';
export type { TransportAdapter } from './adapter';

import { httpLocalTransport } from './http-local';
export const currentTransport = httpLocalTransport;
