import { useCallback, useEffect } from 'react';
import { useMatchConfigStore } from './store';
import { ZONES } from '@/lib/zones';

export function useMatchConfig() {
  const sendToRobot = useCallback(async () => {
    const {
      isReady,
      config,
      generatePayload,
      setError,
      setSending,
      setLastSent,
      setSendStatus,
    } = useMatchConfigStore.getState();

    if (!isReady() && !config.locked) {
      const missing = ZONES.filter(
        (zone) => zone.required && config.assignments[zone.id] === null
      ).map((zone) => zone.shortLabel);
      setError(
        missing.length > 0
          ? `Missing required zones: ${missing.join(', ')}`
          : 'Configuration is not ready'
      );
      return false;
    }

    setSending(true);
    setError(null);

    try {
      const payload = generatePayload();

      setSendStatus({
        messageId: payload.messageId,
        status: 'sending',
        attemptCount: 1,
        maxAttempts: 1,
        lastAttemptAt: null,
        lastError: null,
      });

      const response = await fetch('/api/match-config/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (result.success && result.ack?.persisted) {
        setLastSent(result.timestamp);
        setSendStatus({
          messageId: payload.messageId,
          status: payload.locked ? 'locked' : 'acknowledged',
          attemptCount: 1,
          maxAttempts: 1,
          lastAttemptAt: new Date().toISOString(),
          lastError: null,
        });
        return true;
      }

      const lastError =
        typeof result.message === 'string' && result.message.length > 0
          ? result.message
          : 'Send failed';
      setError(lastError);
      setSendStatus({
        messageId: payload.messageId,
        status: 'failed',
        attemptCount: 1,
        maxAttempts: 1,
        lastAttemptAt: new Date().toISOString(),
        lastError,
      });
      return false;
    } catch {
      setError('Send request failed');
      setSendStatus({
        messageId: 'unknown',
        status: 'failed',
        attemptCount: 1,
        maxAttempts: 1,
        lastAttemptAt: new Date().toISOString(),
        lastError: 'Send request failed',
      });
      return false;
    } finally {
      setSending(false);
    }
  }, []);

  const loadConfig = useCallback(async () => {
    try {
      const response = await fetch('/api/match-config');
      if (response.ok) {
        const loadedConfig = await response.json();
        if (loadedConfig.matchConfigId) {
          useMatchConfigStore.getState().setConfig(loadedConfig);
        }
      }
    } catch (e) {
      console.error('Failed to load config:', e);
    }
  }, []);

  const checkConnection = useCallback(async () => {
    const { setConnectionStatus } = useMatchConfigStore.getState();
    setConnectionStatus('checking');
    try {
      const response = await fetch('/api/match-config');
      setConnectionStatus(response.ok ? 'connected' : 'disconnected');
    } catch {
      setConnectionStatus('disconnected');
    }
  }, []);

  return {
    sendToRobot,
    loadConfig,
    checkConnection,
  };
}

export function useKeyboardShortcuts() {
  const { sendToRobot } = useMatchConfig();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const { resetAll, lock, unlock, config } = useMatchConfigStore.getState();

      switch (e.key.toLowerCase()) {
        case 'r':
          if (!config.locked) {
            resetAll();
          }
          break;
        case 'l':
          if (config.locked) {
            const shouldUnlock = window.confirm(
              'Unlock configuration? This allows edits and should only be done intentionally.'
            );
            if (shouldUnlock) {
              unlock();
            }
          } else {
            lock();
          }
          break;
        case 's':
          if (!e.ctrlKey && !e.metaKey) {
            sendToRobot();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sendToRobot]);
}
