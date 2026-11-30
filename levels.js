export const LEVELS = [
  {
    id: 'shattered-span',
    name: 'The Shattered Span',
    width: 3180,
    height: 1120,
    spawn: { x: 90, y: 760 },
    platforms: [
      // Opening ground and the first low steps.
      { x: 0, y: 840, w: 610, h: 280, kind: 'ground' },
      { x: 250, y: 720, w: 180, h: 24, kind: 'platform' },
      { x: 515, y: 650, w: 190, h: 24, kind: 'platform' },
      { x: 790, y: 755, w: 190, h: 24, kind: 'platform' },

      // A rising and falling sequence to practice controlling jump arcs.
      { x: 1060, y: 680, w: 205, h: 24, kind: 'platform' },
      { x: 1350, y: 600, w: 190, h: 24, kind: 'platform' },
      { x: 1620, y: 705, w: 205, h: 24, kind: 'platform' },
      { x: 1900, y: 625, w: 220, h: 24, kind: 'platform' },
      { x: 2200, y: 545, w: 185, h: 24, kind: 'platform' },
      { x: 2465, y: 700, w: 205, h: 24, kind: 'platform' },

      // The far platform is a safe place to stop and test movement.
      { x: 2720, y: 840, w: 460, h: 280, kind: 'ground' },

      // Solid vertical pieces add edges to run and jump around.
      { x: 1000, y: 760, w: 30, h: 80, kind: 'pillar' },
      { x: 1840, y: 720, w: 34, h: 120, kind: 'pillar' }
    ],
    decorations: [
      { x: 180, y: 800, type: 'lamp' },
      { x: 920, y: 715, type: 'lamp' },
      { x: 1510, y: 560, type: 'lamp' },
      { x: 2110, y: 585, type: 'lamp' },
      { x: 2850, y: 800, type: 'lamp' }
    ]
  }
];
