'use client';

import { useMatchConfigStore } from '@/features/match-config';
import { useMatchConfig } from '@/features/match-config/hooks';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { 
  Send, 
  Lock, 
  Unlock, 
  RotateCcw, 
  Loader2,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { ZONES } from '@/lib/zones';

export function ActionPanel() {
  const { config, isSending, getMissingZones, isReady, lock, unlock, resetAll } =
    useMatchConfigStore();
  const { sendToRobot } = useMatchConfig();
  
  const missingZones = getMissingZones();
  const ready = isReady();
  const canSend = config.locked ? true : ready;

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {missingZones.length > 0 && !config.locked && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <span className="text-amber-400 font-medium">Missing zones: </span>
              <span className="text-amber-300">
                {missingZones
                  .map((id) => {
                    const zone = ZONES.find((z) => z.id === id);
                    if (!zone) {
                      throw new Error(`Unknown zone id: ${id}`);
                    }
                    return zone.shortLabel;
                  })
                  .join(', ')}
              </span>
            </div>
          </div>
        )}

        {ready && !config.locked && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <span className="text-sm text-emerald-400 font-medium">All zones configured</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="send"
            size="lg"
            onClick={sendToRobot}
            disabled={!canSend || isSending}
            className="col-span-2"
          >
            {isSending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-5 w-5 mr-2" />
                Send to Robot
                <kbd className="ml-2 px-1.5 py-0.5 rounded bg-white/10 text-[10px]">S</kbd>
              </>
            )}
          </Button>

          <Button
            variant={config.locked ? 'warning' : 'secondary'}
            onClick={() => {
              if (config.locked) {
                const shouldUnlock = window.confirm(
                  'Unlock configuration? This allows edits and should only be done intentionally.'
                );
                if (shouldUnlock) {
                  unlock();
                }
                return;
              }
              lock();
            }}
            disabled={!ready && !config.locked}
          >
            {config.locked ? (
              <>
                <Unlock className="h-4 w-4 mr-2" />
                Unlock
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-2" />
                Lock
              </>
            )}
            <kbd className="ml-auto px-1.5 py-0.5 rounded bg-white/10 text-[10px]">L</kbd>
          </Button>

          <Button
            variant="outline"
            onClick={resetAll}
            disabled={config.locked}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
            <kbd className="ml-auto px-1.5 py-0.5 rounded bg-white/10 text-[10px]">R</kbd>
          </Button>
        </div>

        <p className="text-[10px] text-zinc-600 text-center">
          Keys: S Send • L Lock • R Reset
        </p>
      </CardContent>
    </Card>
  );
}
