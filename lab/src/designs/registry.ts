// The eight designs. The index page and the tests read this; each design reads its own entry.

export interface Swatch {
  name: string;
  hex: string;
}

export interface Design {
  slug: string;
  /** Order on the index, 1 to 8. */
  n: number;
  name: string;
  /** One line under the name on the index. */
  tagline: string;
  /** What the design is trying, in two sentences. */
  description: string;
  /** The interactive module that carries the design. */
  module: string;
  /** How it behaves on a phone. */
  phone: string;
  palette: Swatch[];
  typefaces: string[];
  ground: 'light' | 'dark';
  /** Browser chrome colour (the ground). */
  themeColor: string;
  /** Length of the intro, for the index. */
  intro: string;
  /** True once src/pages/<slug>/index.astro exists. The index links only to ready designs. */
  ready: boolean;
}

export const designs: Design[] = [
  {
    slug: 'distributary',
    n: 1,
    name: 'Distributary',
    tagline: 'The stem keeps going',
    description:
      'The stem of the mark continues down the page as a spine, and each section branches from it as you scroll. Sediment drifts slowly behind the opening screen.',
    module: 'A spine drawn by scroll, with a branch to each section',
    phone: 'The spine moves to the left edge and the branches open to the right.',
    palette: [
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Ink', hex: '#1C1A18' },
      { name: 'Oxblood', hex: '#6E1F2B' },
      { name: 'Silt', hex: '#B9A88F' },
      { name: 'Deep water', hex: '#1F3A3D' },
    ],
    typefaces: ['Fraunces', 'Figtree'],
    ground: 'light',
    themeColor: '#EFEAE3',
    intro: '3 seconds',
    ready: true,
  },
  {
    slug: 'annotated-thesis',
    n: 2,
    name: 'Annotated Thesis',
    tagline: 'One sentence, then the ledger',
    description:
      'A single serif sentence states the practice, followed by a hairline ledger of equal cells. Margin notes and pen strokes draw themselves as each line scrolls into view, and again when it is hovered or focused.',
    module: 'Margin notes and pen strokes on scroll, hover or focus',
    phone: 'The ledger becomes one column and the margin notes move inline.',
    palette: [
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Ink', hex: '#1C1A18' },
      { name: 'Oxblood', hex: '#6E1F2B' },
      { name: 'Rule', hex: '#CFC7BB' },
    ],
    typefaces: ['Newsreader', 'Hanken Grotesk', 'DM Mono'],
    ground: 'light',
    themeColor: '#EFEAE3',
    intro: '3 seconds',
    ready: true,
  },
  {
    slug: 'drafting-sheet',
    n: 3,
    name: 'Drafting Sheet',
    tagline: 'Drawn to a grid, captioned like a figure',
    description:
      'Visible column rules, figure captions, and registration marks. One figure follows the scroll: a single stem splits into the stages of an engagement.',
    module: 'A scroll-scrubbed figure of the stem splitting into stages',
    phone: 'Twelve columns become four and the figure advances in steps.',
    palette: [
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Graphite', hex: '#23211F' },
      { name: 'Hairline', hex: '#D8D1C6' },
      { name: 'Oxblood', hex: '#6E1F2B' },
    ],
    typefaces: ['Geist', 'Geist Mono'],
    ground: 'light',
    themeColor: '#EFEAE3',
    intro: '3 seconds, plotted with station numbers',
    ready: false,
  },
  {
    slug: 'lamplit',
    n: 4,
    name: 'Lamplit',
    tagline: 'One object under a soft light',
    description:
      'A dark, quiet page with one centred object and a tick-rail index. A soft light follows the pointer across an embossed mark.',
    module: 'A light that follows the pointer over an embossed mark',
    phone: 'With no pointer, the light drifts on its own.',
    palette: [
      { name: 'Oxblood black', hex: '#1E1416' },
      { name: 'Cream', hex: '#E9DCC9' },
      { name: 'Brass', hex: '#B08D57' },
    ],
    typefaces: ['EB Garamond'],
    ground: 'dark',
    themeColor: '#1E1416',
    intro: '3 seconds',
    ready: false,
  },
  {
    slug: 'boardroom',
    n: 5,
    name: 'Boardroom',
    tagline: 'Numbered, left-aligned, brief',
    description:
      'Left-aligned and numbered, with the shortest intro of the set. The engagement is laid out as a timeline whose stages open in place.',
    module: 'An engagement timeline with stages that open in place',
    phone: 'The timeline runs vertically.',
    palette: [
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Ink', hex: '#1C1A18' },
      { name: 'Slate', hex: '#5E6B73' },
      { name: 'Mist', hex: '#DCE0DF' },
      { name: 'Oxblood', hex: '#6E1F2B' },
    ],
    typefaces: ['Marcellus', 'Hanken Grotesk'],
    ground: 'light',
    themeColor: '#EFEAE3',
    intro: 'Under 1.5 seconds',
    ready: false,
  },
  {
    slug: 'calling-card',
    n: 6,
    name: 'Calling Card',
    tagline: 'One screen',
    description:
      'A single oxblood screen: the delta, the name, one sentence, and the date and time. Each label on the delta opens its section as a panel.',
    module: 'Sections that open as panels from the delta',
    phone: 'Panels open as full-screen sheets.',
    palette: [
      { name: 'Oxblood', hex: '#6E1F2B' },
      { name: 'Stone', hex: '#EFEAE3' },
    ],
    typefaces: ['Instrument Serif', 'Geist Mono'],
    ground: 'dark',
    themeColor: '#6E1F2B',
    intro: '3 seconds',
    ready: false,
  },
  {
    slug: 'working-models',
    n: 7,
    name: 'Working Models',
    tagline: 'Prose on the left, a model you can use on the right',
    description:
      'Each idea is paired with something to try. A task-cost estimator works only from the numbers a visitor types in, and a short decision tree suggests where to start.',
    module: 'A task-cost estimator and a "where to start" decision tree',
    phone: 'Each model stacks under its prose with full-width inputs.',
    palette: [
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Ink', hex: '#1C1A18' },
      { name: 'Slate', hex: '#54606B' },
      { name: 'Ochre', hex: '#B8862F' },
      { name: 'Oxblood', hex: '#6E1F2B' },
    ],
    typefaces: ['Instrument Sans', 'IBM Plex Mono', 'Source Serif 4'],
    ground: 'light',
    themeColor: '#EFEAE3',
    intro: '3 seconds',
    ready: false,
  },
  {
    slug: 'didone-on-wine',
    n: 8,
    name: 'Didone on Wine',
    tagline: 'River deltas from orbit, under very large type',
    description:
      'Public-domain satellite images of river deltas run full-bleed under high-contrast capitals. The delta of the mark widens into a window on the first image.',
    module: 'A horizontal rail of delta images',
    phone: 'The rail becomes a strip you swipe, and the type scales down fluidly.',
    palette: [
      { name: 'Wine', hex: '#3A1118' },
      { name: 'Stone', hex: '#EFEAE3' },
      { name: 'Blush', hex: '#E8C9C2' },
      { name: 'River blue', hex: '#1A4489' },
    ],
    typefaces: ['Bodoni Moda', 'Archivo'],
    ground: 'dark',
    themeColor: '#3A1118',
    intro: '3 seconds, ending in a mask reveal',
    ready: false,
  },
];

export const designBySlug = (slug: string): Design => {
  const design = designs.find((d) => d.slug === slug);
  if (!design) throw new Error(`Unknown design: ${slug}`);
  return design;
};

/** Designs whose page exists, in index order. */
export const readyDesigns = (): Design[] => designs.filter((d) => d.ready);
