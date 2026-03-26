import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MatchConfig,
  ZoneId,
  ConfigStatus,
  RobotPayload,
  ColorPattern,
  SendStatus,
} from '@/types';
import { getPresetById } from '@/lib/presets';
import { ZONES } from '@/lib/zones';

interface MatchConfigState {
  config: MatchConfig;
  connectionStatus: 'connected' | 'disconnected' | 'checking';
  isSending: boolean;
  lastError: string | null;
  sendStatus: SendStatus | null;

  setAssignment: (zoneId: ZoneId, presetId: string | null) => void;
  clearAssignment: (zoneId: ZoneId) => void;
  resetAll: () => void;
  lock: () => void;
  unlock: () => void;
  setConfig: (config: MatchConfig) => void;
  setSending: (sending: boolean) => void;
  setLastSent: (timestamp: string) => void;
  setError: (error: string | null) => void;
  setConnectionStatus: (status: 'connected' | 'disconnected' | 'checking') => void;
  setSendStatus: (status: SendStatus | null) => void;

  getStatus: () => ConfigStatus;
  getMissingZones: () => ZoneId[];
  isReady: () => boolean;
  generatePayload: () => RobotPayload;
}

const initialConfig: MatchConfig = {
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

export const useMatchConfigStore = create<MatchConfigState>()(
  persist(
    (set, get) => ({
      config: initialConfig,
      connectionStatus: 'checking',
      isSending: false,
      lastError: null,
      sendStatus: null,

      setAssignment: (zoneId, presetId) => {
        const { config } = get();
        if (config.locked) return;

        set({
          config: {
            ...config,
            assignments: {
              ...config.assignments,
              [zoneId]: presetId,
            },
            updatedAt: new Date().toISOString(),
            status: 'incomplete',
            lastSentAt: null,
          },
          lastError: null,
          sendStatus: null,
        });
      },

      clearAssignment: (zoneId) => {
        const { config } = get();
        if (config.locked) return;

        set({
          config: {
            ...config,
            assignments: {
              ...config.assignments,
              [zoneId]: null,
            },
            updatedAt: new Date().toISOString(),
            status: 'incomplete',
            lastSentAt: null,
          },
          lastError: null,
          sendStatus: null,
        });
      },

      resetAll: () => {
        set({
          config: {
            ...initialConfig,
            matchConfigId: crypto.randomUUID(),
            updatedAt: new Date().toISOString(),
          },
          lastError: null,
          sendStatus: null,
        });
      },

      lock: () => {
        const { config, getMissingZones } = get();
        if (config.locked) return;

        const missing = getMissingZones();
        if (missing.length > 0) {
          const labelById: Record<ZoneId, string> = {
            zoneA: 'A',
            zoneB: 'B',
            zoneC: 'C',
            zoneD: 'D',
          };
          const labels = missing.map((zoneId) => labelById[zoneId]).join(', ');
          set({ lastError: `Cannot lock. Missing zones: ${labels}` });
          return;
        }

        set({
          config: {
            ...config,
            locked: true,
            status: 'locked',
            updatedAt: new Date().toISOString(),
          },
          lastError: null,
          sendStatus: get().sendStatus
            ? {
                ...get().sendStatus!,
                status: 'locked',
              }
            : null,
        });
      },

      unlock: () => {
        const { config } = get();
        set({
          config: {
            ...config,
            locked: false,
            status: config.lastSentAt ? 'sent' : 'ready',
            updatedAt: new Date().toISOString(),
          },
          lastError: null,
        });
      },

      setConfig: (config) => set({ config }),

      setSending: (sending) => set({ isSending: sending }),

      setLastSent: (timestamp) => {
        const { config } = get();
        set({
          config: {
            ...config,
            lastSentAt: timestamp,
            status: 'sent',
          },
        });
      },

      setError: (error) => set({ lastError: error }),

      setConnectionStatus: (status) => set({ connectionStatus: status }),

      setSendStatus: (status) => set({ sendStatus: status }),

      getStatus: () => {
        const { config } = get();
        if (config.locked) return 'locked';

        const requiredZones = ZONES.filter((z) => z.required);
        const allAssigned = requiredZones.every((z) => config.assignments[z.id] !== null);

        if (!allAssigned) return 'incomplete';
        if (config.lastSentAt) return 'sent';

        return 'ready';
      },

      getMissingZones: () => {
        const { config } = get();
        return ZONES.filter((z) => z.required && config.assignments[z.id] === null).map((z) => z.id);
      },

      isReady: () => {
        const { config, getStatus } = get();
        if (config.locked) return false;

        const status = getStatus();
        return status === 'ready' || status === 'sent';
      },

      generatePayload: () => {
        const { config } = get();
        const assignments: Record<ZoneId, ColorPattern | null> = {
          zoneA: null,
          zoneB: null,
          zoneC: null,
          zoneD: null,
        };

        for (const zoneId of Object.keys(config.assignments) as ZoneId[]) {
          const presetId = config.assignments[zoneId];
          if (presetId) {
            const preset = getPresetById(presetId);
            assignments[zoneId] = preset ? preset.colors : null;
          }
        }

        return {
          version: 1,
          messageId: crypto.randomUUID(),
          locked: config.locked,
          updatedAt: config.updatedAt,
          assignments,
          sequences: {
            zoneA: assignments.zoneA ? assignments.zoneA.map((c) => (c === 'yellow' ? 'Y' : 'B')).join('') : null,
            zoneB: assignments.zoneB ? assignments.zoneB.map((c) => (c === 'yellow' ? 'Y' : 'B')).join('') : null,
            zoneC: assignments.zoneC ? assignments.zoneC.map((c) => (c === 'yellow' ? 'Y' : 'B')).join('') : null,
            zoneD: assignments.zoneD ? assignments.zoneD.map((c) => (c === 'yellow' ? 'Y' : 'B')).join('') : null,
          },
        };
      },
    }),
    {
      name: 'eurobot-match-config',
      partialize: (state) => ({ config: state.config }),
    }
  )
);
