import { TransportResult, RobotPayload } from '@/types';

export interface TransportAdapter {
  name: string;
  send(payload: RobotPayload): Promise<TransportResult>;
  checkConnection(): Promise<boolean>;
}

export const createTransportAdapter = (adapter: TransportAdapter): TransportAdapter => adapter;
