'use client';

import { ORDERED_PRESETS } from '@/lib/presets';
import { PresetCard } from './preset-card';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { useMatchConfigStore } from '@/features/match-config';
import { Package } from 'lucide-react';

export function PresetPanel() {
  const { config } = useMatchConfigStore();
  const isLocked = config.locked;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5 text-emerald-500" />
          Arrangements
        </CardTitle>
        <p className="text-xs text-zinc-500 mt-1">
          Order: BBYY → BYYB → YYBB → YBBY → BYBY → YBYB
        </p>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto">
        <div className="grid gap-2">
          {ORDERED_PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              disabled={isLocked}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
