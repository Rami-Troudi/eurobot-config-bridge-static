'use client';

import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  TouchSensor,
  DragStartEvent,
  DragEndEvent,
  closestCenter,
} from '@dnd-kit/core';

import { StatusBar } from '@/components/status-bar';
import { PresetPanel } from '@/components/preset-panel';
import { FieldMap } from '@/components/field-map';
import { PayloadPreview } from '@/components/payload-preview';
import { ActionPanel } from '@/components/action-panel';
import { DragOverlay as PresetDragOverlay } from '@/components/preset-card';
import { useMatchConfigStore, useKeyboardShortcuts } from '@/features/match-config';
import { useMatchConfig } from '@/features/match-config/hooks';
import { Preset, ZoneId } from '@/types';

export default function HomePage() {
  const [activePreset, setActivePreset] = useState<Preset | null>(null);
  const [mounted, setMounted] = useState(false);
  const { setAssignment } = useMatchConfigStore();
  const { checkConnection, loadConfig } = useMatchConfig();

  useKeyboardShortcuts();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 5,
      },
    })
  );

  useEffect(() => {
    setMounted(true);
    checkConnection();
    loadConfig();
  }, [checkConnection, loadConfig]);

  const handleDragStart = (event: DragStartEvent) => {
    const preset = event.active.data.current?.preset as Preset | undefined;
    if (preset) {
      setActivePreset(preset);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActivePreset(null);
    
    const { active, over } = event;
    if (!over) return;

    const preset = active.data.current?.preset as Preset | undefined;
    const zoneId = over.id as ZoneId;

    if (preset && zoneId) {
      setAssignment(zoneId, preset.id);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen flex flex-col">
        <StatusBar />

        <main className="flex-1 p-4 flex flex-col lg:flex-row gap-4 overflow-hidden">
          {/* Left panel - Presets */}
          <aside className="w-full lg:w-72 xl:w-80 flex-shrink-0 order-2 lg:order-1">
            <div className="lg:h-[calc(100vh-8rem)] lg:sticky lg:top-4">
              <PresetPanel />
            </div>
          </aside>

          {/* Center - Field Map */}
          <section className="flex-1 min-w-0 order-1 lg:order-2">
            <div className="h-full min-h-[350px] lg:min-h-0">
              <FieldMap />
            </div>
          </section>

          {/* Right panel - Payload & Actions */}
          <aside className="w-full lg:w-72 xl:w-80 flex-shrink-0 space-y-4 order-3">
            <ActionPanel />
            <div className="h-48 lg:h-[calc(100vh-22rem)]">
              <PayloadPreview />
            </div>
          </aside>
        </main>

        <div className="px-4 pb-4 text-xs text-zinc-500">
          Static pre-match mode. Assign zones manually, send once, then lock.
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activePreset && <PresetDragOverlay preset={activePreset} />}
      </DragOverlay>
    </DndContext>
  );
}
