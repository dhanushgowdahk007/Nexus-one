export const TOTAL_FRAMES = 188;

export function getFrameSrc(frameNumber: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameNumber)));
  return `/frames/${String(clamped).padStart(3, '0')}.webp`;
}

export interface NarrativeScene {
  id: string;
  index: string;
  label: string;
  headline: string;
  supporting?: string;
  frameStart: number;
  frameEnd: number;
  /** Relative scroll weight — Scene 03 receives the largest allocation */
  scrollWeight: number;
  alignment: 'left' | 'bottom-left' | 'center-bottom';
}

export const NARRATIVE_SCENES: NarrativeScene[] = [
  {
    id: 'introduction',
    index: '01',
    label: 'The Introduction',
    headline: 'Beyond the Surface.',
    supporting: 'Designed to be experienced. Engineered to be understood.',
    frameStart: 1,
    frameEnd: 14,
    scrollWeight: 1.15,
    alignment: 'left',
  },
  {
    id: 'disintegration',
    index: '02',
    label: 'The Disintegration',
    headline: 'Look closer.',
    frameStart: 15,
    frameEnd: 37,
    scrollWeight: 1.5,
    alignment: 'bottom-left',
  },
  {
    id: 'engineering',
    index: '03',
    label: 'The Engineering',
    headline: 'Every layer has a purpose.',
    supporting:
      'Precision-machined chassis, stacked logic architecture, and aligned optical assemblies arranged as one continuous system.',
    frameStart: 38,
    frameEnd: 94,
    scrollWeight: 4.2,
    alignment: 'bottom-left',
  },
  {
    id: 'evolution',
    index: '04',
    label: 'The Evolution',
    headline: 'Evolution takes shape.',
    supporting:
      'From deep graphite anodization to mineral silver, surface treatment follows form.',
    frameStart: 95,
    frameEnd: 101,
    scrollWeight: 1.25,
    alignment: 'left',
  },
  {
    id: 'reassembly',
    index: '05',
    label: 'The Reassembly',
    headline: 'Precision comes together.',
    frameStart: 102,
    frameEnd: 167,
    scrollWeight: 2.1,
    alignment: 'bottom-left',
  },
  {
    id: 'reveal',
    index: '06',
    label: 'The Final Reveal',
    headline: 'Meet NEXUS ONE.',
    supporting: "A new perspective on what's possible.",
    frameStart: 168,
    frameEnd: 188,
    scrollWeight: 1.5,
    alignment: 'left',
  },
];

export interface ArchitecturePillar {
  index: string;
  title: string;
  description: string;
  discipline: string;
  span: 'wide' | 'standard';
}

export const ARCHITECTURE_PILLARS: ArchitecturePillar[] = [
  {
    index: '01',
    title: 'Structural Unibody',
    description:
      'A continuous perimeter frame bridges front and rear glass with zero visual interruption. Every chamfer, button recess, and seam is milled to maintain balance in the hand.',
    discipline: 'Industrial Form',
    span: 'wide',
  },
  {
    index: '02',
    title: 'Layered Internal Layout',
    description:
      'Display assembly, logic architecture, induction coil, and power cell sit along a single calibrated axis to eliminate wasted volume.',
    discipline: 'Internal Packaging',
    span: 'standard',
  },
  {
    index: '03',
    title: 'Aligned Optical Housing',
    description:
      'Three distinct optical elements integrate directly into the structural chassis rather than sitting as an isolated afterthought.',
    discipline: 'Optical Craft',
    span: 'standard',
  },
  {
    index: '04',
    title: 'Material Honesty',
    description:
      'Deep Graphite absorbs light with a subdued satin sheen, while Silver/White highlights the crisp geometry of the frame and camera surround.',
    discipline: 'Surface Finish',
    span: 'wide',
  },
];

export interface SpecificationPrinciple {
  category: string;
  element: string;
  description: string;
}

export const SPECIFICATION_PRINCIPLES: SpecificationPrinciple[] = [
  {
    category: 'Architecture',
    element: 'Enclosure',
    description: 'Precision-milled unibody perimeter with flush glass surfaces',
  },
  {
    category: 'Internal',
    element: 'Core Assembly',
    description: 'Multi-tier stacked logic architecture with symmetrical balance',
  },
  {
    category: 'Optics',
    element: 'Camera System',
    description: 'Tri-lens optical array seated within a unified frame housing',
  },
  {
    category: 'Power',
    element: 'Induction',
    description: 'Integrated concentric copper coil aligned to the rear surface',
  },
  {
    category: 'Finishes',
    element: 'Editions',
    description: 'Graphite and Silver / White matte-finished enclosures',
  },
  {
    category: 'Craft',
    element: 'Tolerances',
    description: 'Seamless component integration engineered for tactile permanence',
  },
];

export interface FinishShowcase {
  id: 'graphite' | 'silver';
  name: string;
  caption: string;
  frameNumber: number;
  swatchClass: string;
}

export const FINISH_SHOWCASES: FinishShowcase[] = [
  {
    id: 'graphite',
    name: 'Graphite',
    caption:
      'Subtle dark matte finish with understated edge highlights and seamless optical integration.',
    frameNumber: 1,
    swatchClass: 'bg-zinc-900 border-zinc-600',
  },
  {
    id: 'silver',
    name: 'Silver / White',
    caption:
      'Clean mineral finish that accentuates the sculpted perimeter rails and tri-lens silhouette.',
    frameNumber: 188,
    swatchClass: 'bg-stone-200 border-stone-400',
  },
];
