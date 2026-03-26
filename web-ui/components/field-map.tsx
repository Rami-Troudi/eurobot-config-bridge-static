'use client';

import Image from 'next/image';
import { ZONES } from '@/lib/zones';
import { DropZone } from './drop-zone';
import { useMatchConfigStore } from '@/features/match-config';

export function FieldMap() {
  const { config } = useMatchConfigStore();
  const isLocked = config.locked;

  return (
    <div className="relative w-full">
      <div className="relative aspect-[2200/1468] w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 shadow-2xl shadow-black/40">
        <Image
          src="/maps/table-finale-1.0.png"
          alt="Eurobot 2026 field map"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 70vw"
          className="object-cover select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/5 via-transparent to-zinc-900/20 pointer-events-none" />

        <div className="absolute inset-0">
          {ZONES.map((zone) => (
            <DropZone key={zone.id} zone={zone} />
          ))}
        </div>

        {isLocked && (
          <div className="absolute inset-0 bg-purple-900/10 pointer-events-none flex items-center justify-center">
            <div className="bg-purple-900/80 px-4 py-2 rounded-full border border-purple-500">
              <span className="text-purple-300 text-sm font-semibold">🔒 LOCKED</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-300">
        {ZONES.map((zone) => (
          <span key={zone.id} className="rounded border border-zinc-700 bg-zinc-900/80 px-2 py-1">
            {zone.shortLabel}: {zone.label}
          </span>
        ))}
      </div>
    </div>
  );
}
