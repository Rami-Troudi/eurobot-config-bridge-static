import { ZoneConfig } from '@/types';

export const ZONES: ZoneConfig[] = [
  {
    id: 'zoneA',
    label: 'Right Side Vertical - Upper',
    shortLabel: 'A',
    x: 89.3,
    y: 33.1,
    width: 6.1,
    height: 11.9,
    orientation: 'vertical',
    required: true,
  },
  {
    id: 'zoneB',
    label: 'Center Line - Horizontal',
    shortLabel: 'B',
    x: 58.5,
    y: 54.1,
    width: 6.1,
    height: 11.9,
    orientation: 'horizontal',
    required: true,
  },
  {
    id: 'zoneC',
    label: 'Right Side Vertical - Lower',
    shortLabel: 'C',
    x: 89.3,
    y: 70.2,
    width: 6.1,
    height: 11.9,
    orientation: 'vertical',
    required: true,
  },
  {
    id: 'zoneD',
    label: 'Bottom River - Horizontal',
    shortLabel: 'D',
    x: 59.0,
    y: 85.0,
    width: 6.1,
    height: 11.9,
    orientation: 'horizontal',
    required: true,
  },
];

export const getZoneById = (id: string): ZoneConfig | undefined => {
  return ZONES.find(z => z.id === id);
};
