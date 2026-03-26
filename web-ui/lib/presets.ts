import { Preset } from '@/types';

export const PRESETS: Preset[] = [
  {
    id: 'BBYY',
    label: 'Blue-Blue-Yellow-Yellow',
    shortCode: 'BBYY',
    colors: ['blue', 'blue', 'yellow', 'yellow'],
  },
  {
    id: 'BYYB',
    label: 'Blue-Yellow-Yellow-Blue',
    shortCode: 'BYYB',
    colors: ['blue', 'yellow', 'yellow', 'blue'],
  },
  {
    id: 'YYBB',
    label: 'Yellow-Yellow-Blue-Blue',
    shortCode: 'YYBB',
    colors: ['yellow', 'yellow', 'blue', 'blue'],
  },
  {
    id: 'YBBY',
    label: 'Yellow-Blue-Blue-Yellow',
    shortCode: 'YBBY',
    colors: ['yellow', 'blue', 'blue', 'yellow'],
  },
  {
    id: 'BYBY',
    label: 'Blue-Yellow-Blue-Yellow',
    shortCode: 'BYBY',
    colors: ['blue', 'yellow', 'blue', 'yellow'],
  },
  {
    id: 'YBYB',
    label: 'Yellow-Blue-Yellow-Blue',
    shortCode: 'YBYB',
    colors: ['yellow', 'blue', 'yellow', 'blue'],
  },
];

const PRESET_ORDER: Array<Preset['id']> = ['BBYY', 'BYYB', 'YYBB', 'YBBY', 'BYBY', 'YBYB'];
const presetById = new Map(PRESETS.map((preset) => [preset.id, preset]));
export const ORDERED_PRESETS: Preset[] = PRESET_ORDER.map((id) => presetById.get(id)).filter(
  (preset): preset is Preset => Boolean(preset)
);

export const getPresetById = (id: string): Preset | undefined => {
  return PRESETS.find(p => p.id === id);
};
