'use client';

import { useDroppable } from '@dnd-kit/core';
import { ZoneConfig, ZoneId } from '@/types';
import { useMatchConfigStore } from '@/features/match-config';
import { getPresetById } from '@/lib/presets';
import { ColorPattern } from './preset-card';
import { cn } from '@/lib/utils';
import { X, Target } from 'lucide-react';

interface DropZoneProps {
  zone: ZoneConfig;
}

export function DropZone({ zone }: DropZoneProps) {
  const { config, clearAssignment } = useMatchConfigStore();
  const assignment = config.assignments[zone.id];
  const preset = assignment ? getPresetById(assignment) : null;
  const isLocked = config.locked;
  
  const { isOver, setNodeRef } = useDroppable({
    id: zone.id,
    disabled: isLocked,
  });

  return (
    <div
      ref={setNodeRef}
      data-testid={`zone-${zone.id}`}
      aria-label={`Zone ${zone.shortLabel}`}
      className={cn(
        'dnd-no-transition absolute rounded-md border-2 border-dashed',
        'flex flex-col items-center justify-center gap-1 p-1 md:p-2',
        'touch-manipulation',
        !assignment && !isOver && 'border-zinc-300/80 bg-zinc-900/40',
        !assignment && isOver && 'border-emerald-400 bg-emerald-500/18',
        assignment && 'border-solid border-emerald-400/90 bg-zinc-950/28',
        isLocked && assignment && 'border-purple-600 bg-purple-900/30',
        isLocked && 'cursor-not-allowed'
      )}
      style={{
        left: `${zone.x}%`,
        top: `${zone.y}%`,
        width: `${zone.width}%`,
        height: `${zone.height}%`,
      }}
    >
      <div className={cn(
        'absolute -top-3 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[10px] font-bold',
        'bg-zinc-900/90 border border-zinc-700',
        assignment ? 'text-emerald-400' : 'text-zinc-400'
      )}>
        {zone.shortLabel}
      </div>

      {preset ? (
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-0.5">
            <ColorPattern
              colors={preset.colors}
              mode="fill"
              orientation={zone.orientation}
              className="h-full w-full"
            />
            <span className="absolute -bottom-3 text-[9px] md:text-[10px] font-mono text-emerald-300">
              {preset.shortCode}
            </span>
            
            {!isLocked && (
              <button
              onClick={(e) => {
                e.stopPropagation();
                clearAssignment(zone.id);
              }}
              className="absolute -top-2 -right-2 z-20 p-0.5 rounded-full bg-red-600 text-white hover:bg-red-500 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1 text-zinc-400">
          <Target className={cn('h-5 w-5', isOver && 'text-emerald-400 animate-pulse')} />
          <span className="text-[9px] md:text-[10px]">Drop</span>
        </div>
      )}
    </div>
  );
}
