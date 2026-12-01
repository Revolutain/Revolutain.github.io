// DRAFT copy, awaiting partner review.
//
// Every string the two working models show that is not in content/site.ts lives here. The rest of
// the page takes its copy from site.ts unchanged. Rules these strings follow: no promise of
// savings, no benchmark, no statistic, no price, and no percentage of the firm's own. The task-cost
// estimator multiplies the visitor's numbers and nothing else; the tree always starts with the
// diagnostic, as site.ts says every engagement does. NOTES.md lists every string for review.
//
// This file has no imports, so the page script can read it without pulling in the site copy.

export type FieldId = 'people' | 'hours' | 'cost' | 'weeks' | 'share';

export interface EstimatorField {
  id: FieldId;
  label: string;
  /** Placeholder. Always begins "e.g." so it cannot be read as a claim. */
  example: string;
  /** The line under the field: what the number is. A validation message replaces it. */
  hint: string;
  /** Largest value that makes sense, and what to say above it. */
  max?: number;
  tooLarge?: string;
  /** Longest entry accepted, in characters. */
  maxLength: number;
}

export const estimator = {
  kicker: 'Model 1',
  name: 'Task-cost estimator',
  title: 'What does a repetitive task cost in a year?',
  intro: 'Type in four numbers of your own. The model multiplies them and adds nothing.',
  fields: [
    { id: 'people', label: 'People doing the task', example: 'e.g. 3', hint: 'people', maxLength: 6 },
    {
      id: 'hours',
      label: 'Hours each, per week',
      example: 'e.g. 4',
      hint: 'hours one person spends on it',
      max: 168,
      tooLarge: 'A week has 168 hours.',
      maxLength: 5,
    },
    { id: 'cost', label: 'Loaded cost per hour', example: 'e.g. 40', hint: 'pay plus overheads', maxLength: 8 },
    {
      id: 'weeks',
      label: 'Weeks worked per year',
      example: 'e.g. 48',
      hint: 'weeks',
      max: 52,
      tooLarge: 'A year has 52 weeks.',
      maxLength: 4,
    },
  ] as EstimatorField[],
  share: {
    id: 'share',
    label: 'Share of that time you think could be removed',
    example: 'e.g. 25',
    hint: 'percent, optional. Your own guess: we suggest no figure.',
    max: 100,
    tooLarge: 'Enter a share between 0 and 100.',
    maxLength: 5,
  } as EstimatorField,
  /** Shown under a field when what was typed is not a number. */
  notNumber: 'Use digits only, such as 4 or 4.5.',
  results: {
    hours: 'Hours per year',
    cost: 'Cost per year',
    costNote: 'in whatever currency you typed',
    /** Read out in place of a figure that cannot be worked out yet. */
    pending: 'not worked out yet',
  },
  working: {
    heading: 'Working',
    hours: 'people × hours each per week × weeks per year',
    cost: 'hours per year × loaded cost per hour',
  },
  split: {
    removed: 'Could be removed',
    kept: 'Would remain',
  },
  example: {
    button: 'Fill in an example',
    clear: 'Clear',
    flag: 'Example figures, not an estimate. Replace them with your own.',
    /** The same figures as the placeholders. The share is left empty on purpose. */
    values: { people: '3', hours: '4', cost: '40', weeks: '48' } as Partial<Record<FieldId, string>>,
  },
  privacy: 'Your numbers stay in this browser. Nothing is stored or sent.',
  tie: 'The time study in the diagnostic measures this properly, by self-reporting and sampled observation. This is the rough version.',
  noScript: 'This model needs scripts to run. The sum is short enough to do by hand:',
} as const;

export type SectionTarget = 'diagnose' | 'build' | 'train' | 'sustain';

export interface TreeOption {
  /** Token for this answer: a first-question answer, or the section the path ends at. */
  value: string;
  label: string;
}

export interface TreeQuestion {
  id: string;
  n: number;
  legend: string;
  /** For a second question: the first-question answer that leads here. */
  after?: string;
  options: TreeOption[];
}

export const tree = {
  kicker: 'Model 2',
  name: 'Where to start',
  title: 'Two questions, one suggestion',
  intro: 'A suggestion about where to read first, nothing more.',
  caption: 'Every path begins with the diagnostic. The branch marks what is most likely to follow.',
  questions: [
    {
      id: 'q1',
      n: 1,
      legend: 'What is in place today?',
      options: [
        { value: 'a', label: 'Nothing built yet' },
        { value: 'b', label: 'Tools or systems already in use' },
      ],
    },
    {
      id: 'q2a',
      n: 2,
      after: 'a',
      legend: 'Do you know which task to fix first?',
      options: [
        { value: 'diagnose', label: 'Not yet' },
        { value: 'build', label: 'Yes, we know the task' },
      ],
    },
    {
      id: 'q2b',
      n: 2,
      after: 'b',
      legend: 'What do they need most?',
      options: [
        { value: 'train', label: 'People who use them well' },
        { value: 'sustain', label: 'Someone to keep them running' },
      ],
    },
  ] as TreeQuestion[],
  /** The four ends of the tree, top to bottom, in page order. */
  outcomes: [
    { id: 'diagnose', text: 'Start with the diagnostic. Finding which task to fix first is what it is for.' },
    { id: 'build', text: 'Start with the diagnostic. The part most likely to follow is a build.' },
    { id: 'train', text: 'Start with the diagnostic. The part most likely to follow is training.' },
    { id: 'sustain', text: 'Start with the diagnostic. The part most likely to follow is a retainer or a named advisor.' },
  ] as { id: SectionTarget; text: string }[],
  result: {
    heading: 'Suggestion',
    waiting: 'Answer both questions and the suggestion appears here.',
    first: 'First',
    then: 'Then, most likely',
  },
  reset: 'Start again',
  noScript: 'This model needs scripts to run. The same tree, written out:',
} as const;
