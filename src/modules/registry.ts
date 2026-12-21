import type { ModuleManifest } from '../types';

export const MODULE_REGISTRY: ModuleManifest[] = [
  {
    id: 'game-art',
    name: 'Game Art Studio',
    description: 'Blob character sculpting, randomization, and color customization',
    icon: '🎨',
    enabled: true,
    route: '/modules/game-art',
  },
  {
    id: 'dpd-viscom',
    name: 'DPD Visual Communication',
    description: 'Per-user layout builder, widget toggler, theme & background customizer',
    icon: '🖥️',
    enabled: true,
    route: '/modules/dpd-viscom',
  },
  {
    id: 'interior-design',
    name: 'Interior Design',
    description: 'Room/sofa/lighting prop placement and lounge theming',
    icon: '🛋️',
    enabled: false,
    route: '/modules/interior-design',
  },
  {
    id: 'animation-motion',
    name: 'Animation & Motion',
    description: 'Blob idle, drowning, and victory animation sequences',
    icon: '🎬',
    enabled: false,
    route: '/modules/animation-motion',
  },
  {
    id: 'advertising',
    name: 'Advertising & Social',
    description: 'Campus boards, posters, and social feed widget integration',
    icon: '📢',
    enabled: false,
    route: '/modules/advertising',
  },
];
