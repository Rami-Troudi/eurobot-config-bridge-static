import { MatchConfig } from '@/types';
import { writeFileSync, readFileSync, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';

const STORAGE_PATH = join(process.cwd(), 'data', 'match-config.json');

const DEFAULT_CONFIG: MatchConfig = {
  matchConfigId: crypto.randomUUID(),
  updatedAt: new Date().toISOString(),
  locked: false,
  assignments: {
    zoneA: null,
    zoneB: null,
    zoneC: null,
    zoneD: null,
  },
  status: 'incomplete',
  lastSentAt: null,
};

let inMemoryConfig: MatchConfig = { ...DEFAULT_CONFIG };

export function getConfig(): MatchConfig {
  if (existsSync(STORAGE_PATH)) {
    const data = readFileSync(STORAGE_PATH, 'utf-8');
    inMemoryConfig = JSON.parse(data);
  }
  return { ...inMemoryConfig };
}

export function saveConfig(config: Partial<MatchConfig>): MatchConfig {
  inMemoryConfig = {
    ...inMemoryConfig,
    ...config,
    updatedAt: new Date().toISOString(),
  };
  const dir = join(process.cwd(), 'data');
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(STORAGE_PATH, JSON.stringify(inMemoryConfig, null, 2));

  return { ...inMemoryConfig };
}

export function resetConfig(): MatchConfig {
  inMemoryConfig = {
    ...DEFAULT_CONFIG,
    matchConfigId: crypto.randomUUID(),
    updatedAt: new Date().toISOString(),
  };
  if (existsSync(STORAGE_PATH)) {
    unlinkSync(STORAGE_PATH);
  }

  return { ...inMemoryConfig };
}
