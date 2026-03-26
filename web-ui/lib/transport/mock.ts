import { createTransportAdapter, TransportAdapter } from './adapter';
import { RobotAck, RobotPayload, TransportResult } from '@/types';
import { createHash } from 'crypto';

export const mockTransport: TransportAdapter = createTransportAdapter({
  name: 'Mock Transport',
  
  async send(payload: RobotPayload): Promise<TransportResult> {
    await new Promise(resolve => setTimeout(resolve, 350));
    
    console.log('[MockTransport] Sending payload:', JSON.stringify(payload, null, 2));

    const hash = createHash('sha256')
      .update(JSON.stringify(payload))
      .digest('hex')
      .slice(0, 16);

    const ack: RobotAck = {
      messageId: payload.messageId,
      accepted: true,
      persisted: true,
      lockApplied: payload.locked,
      configHash: hash,
      storedAt: new Date().toISOString(),
      reason: null,
    };
    
    return {
      success: true,
      message: 'Configuration persisted on robot (mock)',
      timestamp: new Date().toISOString(),
      ack,
    };
  },
  
  async checkConnection(): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return true;
  },
});
