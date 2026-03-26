import { createTransportAdapter, TransportAdapter } from './adapter';
import { RobotPayload, TransportResult } from '@/types';

const ROBOT_ENDPOINT = process.env.ROBOT_CONFIG_URL;

export const httpLocalTransport: TransportAdapter = createTransportAdapter({
  name: 'HTTP Local Robot',

  async send(payload: RobotPayload): Promise<TransportResult> {
    if (!ROBOT_ENDPOINT) {
      throw new Error('ROBOT_CONFIG_URL is required for HTTP Local Robot transport');
    }

    const response = await fetch(ROBOT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const body = await response.json();
    const message = body.message;
    const timestamp = body.timestamp;
    const success = body.success === true;
    const ack = body.ack;

    if (!response.ok) {
      return {
        success: false,
        message,
        timestamp: new Date().toISOString(),
        ack,
      };
    }

    return {
      success,
      message,
      timestamp,
      ack,
    };
  },

  async checkConnection(): Promise<boolean> {
    if (!ROBOT_ENDPOINT) {
      return false;
    }

    try {
      const response = await fetch(ROBOT_ENDPOINT, { method: 'GET' });
      return response.ok;
    } catch {
      return false;
    }
  },
});
