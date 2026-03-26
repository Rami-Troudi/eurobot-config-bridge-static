'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Preset, CrateColor } from '@/types';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

interface PresetCardProps {
  preset: Preset;
  disabled?: boolean;
  compact?: boolean;
}

type PatternSize = 'sm' | 'md' | 'lg';
type PatternMode = 'compact' | 'fill';

const compactPatternSizes: Record<PatternSize, { block: string; gap: string; padding: string }> = {
  sm: { block: 'w-[9px] h-[15px]', gap: 'gap-[2px]', padding: 'p-[2px]' },
  md: { block: 'w-[11px] h-[18px]', gap: 'gap-[2px]', padding: 'p-[2px]' },
  lg: { block: 'w-[13px] h-[22px]', gap: 'gap-[3px]', padding: 'p-[3px]' },
};

const woodBlockClass = (color: CrateColor): string =>
  cn(
    'rounded-[2px] border border-black/40',
    'shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.35),0_1px_1px_rgba(0,0,0,0.4)]',
    "after:pointer-events-none after:absolute after:inset-x-0 after:top-[38%] after:h-[1px] after:bg-black/15 after:content-['']",
    'relative overflow-hidden',
    color === 'yellow'
      ? 'bg-gradient-to-b from-yellow-100 via-yellow-400 to-yellow-700'
      : 'bg-gradient-to-b from-blue-100 via-blue-500 to-blue-900'
  );

export function ColorPattern({ 
  colors, 
  size = 'md',
  mode = 'compact',
  orientation = 'horizontal',
  className 
}: { 
  colors: CrateColor[]; 
  size?: PatternSize;
  mode?: PatternMode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  const isHorizontal = orientation === 'horizontal';

  if (mode === 'fill') {
    return (
      <div
        className={cn(
          'grid h-full w-full rounded-[3px] bg-black/20 p-[2px]',
          'shadow-[inset_0_1px_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.25)]',
          isHorizontal ? 'grid-cols-4 grid-rows-1 gap-[2px]' : 'grid-cols-1 grid-rows-4 gap-[2px]',
          className
        )}
      >
        {colors.map((color, i) => (
          <div key={i} className={cn('h-full w-full', woodBlockClass(color))} />
        ))}
      </div>
    );
  }

  const sizeClass = compactPatternSizes[size];

  return (
    <div
      className={cn(
        'inline-flex rounded-[4px] bg-black/20',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.25)]',
        isHorizontal ? 'flex-row' : 'flex-col',
        sizeClass.gap,
        sizeClass.padding,
        className
      )}
    >
      {colors.map((color, i) => (
        <div key={i} className={cn(sizeClass.block, woodBlockClass(color))} />
      ))}
    </div>
  );
}

export function PresetCard({ preset, disabled, compact }: PresetCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: preset.id,
    data: { preset },
    disabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 50 : undefined,
    willChange: isDragging ? 'transform' : undefined,
  } as const;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      data-testid={`preset-${preset.id}`}
      className={cn(
        'dnd-no-transition group relative flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/80 p-3 transition-colors',
        !disabled && 'cursor-grab hover:border-zinc-600 hover:bg-zinc-800 active:cursor-grabbing',
        disabled && 'opacity-50 cursor-not-allowed',
        isDragging && 'opacity-70 shadow-2xl shadow-emerald-500/20 ring-2 ring-emerald-500',
        compact && 'p-2'
      )}
    >
      <GripVertical className={cn(
        'h-4 w-4 text-zinc-500 transition-colors',
        !disabled && 'group-hover:text-zinc-400'
      )} />
      
      <ColorPattern colors={preset.colors} size={compact ? 'sm' : 'md'} orientation="horizontal" />
      
      <div className="flex flex-col min-w-0">
        <span className={cn(
          'font-mono font-bold text-zinc-200',
          compact ? 'text-xs' : 'text-sm'
        )}>
          {preset.shortCode}
        </span>
        {!compact && (
          <span className="text-[10px] text-zinc-500 truncate">
            {preset.label}
          </span>
        )}
      </div>
    </div>
  );
}

export function DragOverlay({ preset }: { preset: Preset }) {
  return (
    <div className="dnd-no-transition flex items-center gap-3 rounded-lg border-2 border-emerald-500 bg-zinc-900 p-3 shadow-2xl shadow-emerald-500/30">
      <ColorPattern colors={preset.colors} size="md" orientation="horizontal" />
      <span className="font-mono font-bold text-emerald-400">{preset.shortCode}</span>
    </div>
  );
}
