export type CrateColor = 'yellow' | 'blue';

export type ColorPattern = [CrateColor, CrateColor, CrateColor, CrateColor];

export interface Preset {
  id: string;
  label: string;
  shortCode: string;
  colors: ColorPattern;
}

export type ZoneId = 'zoneA' | 'zoneB' | 'zoneC' | 'zoneD';

export type Assignments = Record<ZoneId, string | null>;

export type ConfigStatus = 'incomplete' | 'ready' | 'sent' | 'locked';

export interface MatchConfig {
  matchConfigId: string;
  updatedAt: string;
  locked: boolean;
  assignments: Assignments;
  status: ConfigStatus;
  lastSentAt: string | null;
}

export interface RobotPayload {
  version: number;
  messageId: string;
  locked: boolean;
  updatedAt: string;
  assignments: Record<ZoneId, ColorPattern | null>;
  sequences: Record<ZoneId, string | null>;
  forceOverride?: boolean;
}

export interface RobotAck {
  messageId: string;
  accepted: boolean;
  persisted: boolean;
  lockApplied: boolean;
  configHash: string;
  storedAt: string;
  reason: string | null;
}

export interface SendStatus {
  messageId: string;
  status: 'pending' | 'sending' | 'acknowledged' | 'failed' | 'locked';
  attemptCount: number;
  maxAttempts: number;
  lastAttemptAt: string | null;
  lastError: string | null;
}

export interface TransportResult {
  success: boolean;
  message: string;
  timestamp: string;
  ack?: RobotAck;
  attempts?: number;
}

export interface ZoneConfig {
  id: ZoneId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  orientation: 'horizontal' | 'vertical';
  required: boolean;
}
