'use client';

import { useMatchConfigStore } from '@/features/match-config';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { Wifi, WifiOff, Loader2, Bot, Clock, AlertTriangle } from 'lucide-react';

export function StatusBar() {
  const { config, connectionStatus, getStatus, lastError, sendStatus } =
    useMatchConfigStore();
  const status = getStatus();

  const statusConfig = {
    incomplete: { label: 'Incomplete', variant: 'warning' as const, icon: '⚠️' },
    ready: { label: 'Ready', variant: 'success' as const, icon: '✓' },
    sent: { label: 'Sent', variant: 'success' as const, icon: '📡' },
    locked: { label: 'Locked', variant: 'locked' as const, icon: '🔒' },
  };

  const currentStatus = statusConfig[status];

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: false 
    });
  };

  return (
    <header className="flex items-center justify-between gap-4 px-4 py-3 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-emerald-500" />
          <h1 className="text-lg font-bold text-zinc-100 hidden sm:block">
            Eurobot 2026
          </h1>
          <span className="text-zinc-500 hidden md:inline">Pre-Match Config</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {config.lastSentAt && (
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800 px-2 py-1 rounded">
            <Clock className="h-3 w-3" />
            <span className="hidden sm:inline">Last sent:</span>
            <span className="font-mono">{formatTime(config.lastSentAt)}</span>
          </div>
        )}

        <Badge variant={currentStatus.variant}>
          <span>{currentStatus.icon}</span>
          <span>{currentStatus.label}</span>
        </Badge>

        {sendStatus && (
          <Badge
            variant={
              sendStatus.status === 'acknowledged' || sendStatus.status === 'locked'
                ? 'success'
                : sendStatus.status === 'failed'
                ? 'error'
                : 'info'
            }
          >
            <span>TX</span>
            <span>{sendStatus.status}</span>
          </Badge>
        )}

        <div className={cn(
          'flex items-center gap-1.5 px-2 py-1 rounded text-xs',
          connectionStatus === 'connected' && 'text-emerald-400',
          connectionStatus === 'disconnected' && 'text-red-400',
          connectionStatus === 'checking' && 'text-amber-400'
        )}>
          {connectionStatus === 'connected' && <Wifi className="h-4 w-4" />}
          {connectionStatus === 'disconnected' && <WifiOff className="h-4 w-4" />}
          {connectionStatus === 'checking' && <Loader2 className="h-4 w-4 animate-spin" />}
          <span className="hidden sm:inline capitalize">{connectionStatus}</span>
        </div>

        {lastError && (
          <Badge variant="error" className="max-w-[260px]">
            <AlertTriangle className="h-3 w-3" />
            {lastError}
          </Badge>
        )}
      </div>
    </header>
  );
}
