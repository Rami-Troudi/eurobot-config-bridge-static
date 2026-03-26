import { createHash } from 'crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'fs';
import { join } from 'path';
import { RobotAck, RobotPayload } from '@/types';

interface PersistedRobotConfig {
  payload: RobotPayload;
  configHash: string;
  storedAt: string;
}

const DATA_DIR = join(process.cwd(), 'data');
const ROBOT_CONFIG_PATH = join(DATA_DIR, 'robot-active-config.json');
const ROBOT_BACKUP_PATH = join(DATA_DIR, 'robot-active-config.backup.json');
const ACK_INDEX_PATH = join(DATA_DIR, 'robot-ack-index.json');

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(path: string): T | null {
  if (!existsSync(path)) {
    return null;
  }
  const content = readFileSync(path, 'utf-8');
  return JSON.parse(content) as T;
}

function writeJsonAtomic(path: string, value: unknown): void {
  ensureDataDir();
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf-8');
  renameSync(tmp, path);
}

function buildConfigHash(payload: RobotPayload): string {
  return createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
}

function validatePayloadForPersistence(payload: RobotPayload): string | null {
  const missingAssignments = Object.entries(payload.assignments).filter(([, pattern]) => !pattern);
  if (missingAssignments.length > 0) {
    return `Missing assignments: ${missingAssignments.map(([zone]) => zone).join(', ')}`;
  }

  return null;
}

export function persistRobotPayload(payload: RobotPayload): RobotAck {
  ensureDataDir();

  const ackIndex = readJsonFile<Record<string, RobotAck>>(ACK_INDEX_PATH) ?? {};
  const prior = ackIndex[payload.messageId];
  if (prior) {
    return prior;
  }

  const validationError = validatePayloadForPersistence(payload);
  if (validationError) {
    const rejected: RobotAck = {
      messageId: payload.messageId,
      accepted: false,
      persisted: false,
      lockApplied: false,
      configHash: '',
      storedAt: new Date().toISOString(),
      reason: validationError,
    };

    ackIndex[payload.messageId] = rejected;
    writeJsonAtomic(ACK_INDEX_PATH, ackIndex);
    return rejected;
  }

  const configHash = buildConfigHash(payload);
  const storedAt = new Date().toISOString();

  const persisted: PersistedRobotConfig = {
    payload,
    configHash,
    storedAt,
  };

  if (existsSync(ROBOT_CONFIG_PATH)) {
    const priorConfig = readJsonFile<PersistedRobotConfig>(ROBOT_CONFIG_PATH);
    if (priorConfig) {
      writeJsonAtomic(ROBOT_BACKUP_PATH, priorConfig);
    }
  }

  writeJsonAtomic(ROBOT_CONFIG_PATH, persisted);

  const ack: RobotAck = {
    messageId: payload.messageId,
    accepted: true,
    persisted: true,
    lockApplied: payload.locked,
    configHash,
    storedAt,
    reason: null,
  };

  ackIndex[payload.messageId] = ack;
  writeJsonAtomic(ACK_INDEX_PATH, ackIndex);
  return ack;
}

export function getPersistedRobotConfig(): PersistedRobotConfig | null {
  return readJsonFile<PersistedRobotConfig>(ROBOT_CONFIG_PATH);
}
