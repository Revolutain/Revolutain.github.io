// The one copy source for every design in the lab.
//
// Lifted from versions/_src/pages/*.html under the rules in versions/CONTENT.md, with the brand
// written "Alluvial Strategy". Those rules still hold here: partners in the order Scott, James,
// John Edward (never "John"); bios name no employers and carry no figures; no prices; no
// geography apart from LSU roles; no invented metrics, clients, or testimonials; spaced hyphens
// only. No email address is shown until the brand has a domain.
//
// Designs choose what to show and how. They do not rewrite these strings. If a design needs a
// sentence that is not here, add it here so every design can use it.

export const brand = {
  name: 'Alluvial Strategy',
  descriptor: 'Practical AI and data work for owner-led businesses',
} as const;

export const meta = {
  title: 'Alluvial Strategy - practical AI and data work for owner-led businesses',
  description:
    'A three-partner practice that finds where data and AI pay off, builds what is worth building, and trains the people who will use it. Every engagement starts with a fixed-fee diagnostic.',
} as const;

export type SectionId = 'diagnose' | 'build' | 'train' | 'sustain' | 'approach' | 'partners' | 'contact';

/**
 * The seven sections as they sit on the delta, left to right. This is the one array that fixes
 * which strand belongs to which section: Diagnose is the centre stem.
 */
export const deltaOrder: readonly SectionId[] = ['build', 'train', 'sustain', 'diagnose', 'approach', 'partners', 'contact'];

/** The order the sections appear down the page, and the order of every menu. */
export const pageOrder: readonly SectionId[] = ['diagnose', 'build', 'train', 'sustain', 'approach', 'partners', 'contact'];

/** Strand index (0 to 6, left to right) for a section. */
export const branchOf = (id: SectionId): number => deltaOrder.indexOf(id);

export const labels: Record<SectionId, string> = {
  diagnose: 'Diagnose',
  build: 'Build',
  train: 'Train',
  sustain: 'Sustain',
  approach: 'Approach',
  partners: 'Partners',
  contact: 'Contact',
};

export interface Fact {
  label: string;
  value: string;
}

export interface Service {
  name: string;
  summary: string;
  points?: string[];
}

export const hero = {
  status: ['Partner-led', 'Diagnostic-first', 'Fixed-fee engagements'],
  titleLines: ['Practical AI and data work', 'for owner-led businesses'],
  lead: 'Alluvial Strategy works with owners and their teams to find where data and AI pay off, build what is worth building, and train the people who will use it.',
  primaryAction: { label: 'Book a discovery call', href: '#contact' },
  secondaryAction: { label: 'See how we work', href: '#approach' },
} as const;

/** The three stages in one line each, for summaries and timelines. */
export const stages = [
  {
    id: 'diagnose' as SectionId,
    n: 1,
    name: 'Diagnose',
    summary: 'A two-to-three-week Operational Diagnostic, partner-led, fixed fee.',
    duration: 'Two to three weeks',
  },
  {
    id: 'build' as SectionId,
    n: 2,
    name: 'Build and train',
    summary: 'Fixed-scope builds, and training for the people who will use them.',
    duration: 'Fixed scope, agreed before work begins',
  },
  {
    id: 'sustain' as SectionId,
    n: 3,
    name: 'Sustain',
    summary: 'A retainer or a named advisor, so what we built keeps working after we leave.',
    duration: 'Six-month minimum',
  },
] as const;

export const diagnose = {
  id: 'diagnose' as SectionId,
  eyebrow: 'Stage 1',
  title: 'Diagnose',
  service: 'Operational Diagnostic',
  lead: 'The diagnostic opens every relationship. A partner leads it, the fee is fixed, and it takes two to three weeks.',
  whatWeDo: {
    heading: 'What we do',
    items: [
      'Interview the owner, the operations and finance leads, and two to four frontline staff',
      'Inventory the systems in use, where the data lives, how it moves, and what breaks',
      'Run a time study of the most repetitive workflows, combining self-reporting with sampled observation',
      'Review security and data handling: access, backups, credentials, vendor exposure',
    ],
  },
  whatYouReceive: {
    heading: 'What you receive',
    items: [
      'A ranked opportunity map: each intervention with estimated hours saved, revenue effect, cost, and risk',
      'A recommended set of tools matched to the processes we observed, and a plan for training the team to use them',
      'A written report, a 60-minute readout with the owner, and a 90-day plan',
      'Fixed-price quotes for the top two or three interventions',
    ],
  },
  facts: [
    { label: 'How long', value: 'Two to three weeks.' },
    { label: 'Who is involved', value: 'A partner, with the owner and the operations and finance leads.' },
    { label: 'How it is priced', value: 'Fixed fee, credited against any build started within 60 days.' },
  ] as Fact[],
  credit: 'The diagnostic fee is credited against any build started within 60 days.',
} as const;

export const build = {
  id: 'build' as SectionId,
  eyebrow: 'Stage 2',
  title: 'Build',
  lead: 'From the diagnostic a client may commission a build, adopt a recommended set of tools with training for the people who will use them, or do both.',
  services: [
    {
      name: 'Decision Science Builds',
      summary: 'Models and dashboards that turn the data you already have into decisions.',
      points: [
        'Demand forecasts',
        'Pricing and margin analysis',
        'KPI frameworks with an executive dashboard',
        'Customer or job profitability',
        'Capacity and scheduling',
        'Forecast-driven budgets',
      ],
    },
    {
      name: 'Infrastructure and Data Platform Builds',
      summary: 'The plumbing: one governed place for your data and reliable connections between the systems you run.',
      points: [
        'Spreadsheets consolidated into a governed database',
        'Point-of-sale, CRM, accounting, and scheduling systems integrated',
        'A reporting layer over the systems you already run',
        'Migration off legacy Access and Excel',
        'Backups, access control, credential hygiene, and cloud right-sizing',
      ],
    },
    {
      name: 'Workflow Automation and LLM Integration',
      summary: 'Automation for the repetitive work, with language models where rules are not enough.',
      points: [
        'Document intake and extraction into structured records',
        'Voice-to-record documentation',
        'Drafting assistants grounded in your own documents',
        'Email and ticket triage',
        'Pipelines that watch your data and escalate exceptions',
      ],
    },
  ] as Service[],
  principles: {
    heading: 'How we build',
    lead: 'The same rules apply to every build, and we put them in writing.',
    items: [
      'Rules first, with a language model as the fallback',
      'A human in the loop for anything consequential',
      'Provider-agnostic: the model is chosen on measured cost and accuracy',
      'Every automated decision is logged',
      'Data-handling terms reviewed by counsel',
    ],
  },
  facts: [
    { label: 'How long', value: 'Fixed scope, agreed before work begins.' },
    { label: 'Who is involved', value: 'Partner-led delivery with your process owner.' },
    { label: 'How it is priced', value: 'Fixed fee per statement of work.' },
  ] as Fact[],
} as const;

export const train = {
  id: 'train' as SectionId,
  eyebrow: 'Alongside every stage',
  title: 'Train',
  heading: 'Training that changes how people work',
  lead: 'Our training is built on your tools, your data, and tasks your team already does. It comes in two kinds: structured courses on using AI well, and programs tailored to your business after we have watched how your teams work. Every format is live and instructor-led, on-site or virtual.',
  formats: [
    {
      name: 'AI Foundations Workshop',
      length: 'Half day',
      audience: 'Whole team, up to 20 people',
      summary: "A safe-use policy, prompting that works, your approved tools, and hands-on practice on the team's real tasks.",
    },
    {
      name: 'Role Accelerator Workshop',
      length: 'Full day',
      audience: 'One function: finance, operations, sales, or legal',
      summary: 'Function-specific workflows built live on your data and documents.',
    },
    {
      name: 'Team Enablement Program',
      length: 'Six weeks, one 90-minute session a week plus office hours',
      audience: '6 to 15 people',
      summary: 'Each participant automates one real task. The program ends with a demo day and an internal playbook.',
    },
    {
      name: 'Leadership Briefing',
      length: 'Two hours',
      audience: 'Owners and executives',
      summary: 'What is real, what is risk, how to govern AI use, and what to fund next.',
    },
    {
      name: 'Public Cohort Session',
      length: 'One evening or a half day, monthly',
      audience: 'Small-business owners',
      summary: 'An open, entry-level session for owners who want to see what this looks like before committing to anything.',
    },
  ],
  fits: {
    heading: 'Alongside, not after',
    lead: 'Training runs alongside, not after: with the diagnostic, with every build, or on its own.',
    items: [
      {
        name: 'With the diagnostic',
        summary: 'The study of how your teams work ends in a proposed tool set and training for the people who will use it.',
      },
      { name: 'With every build', summary: 'Each build ships with a training deck produced from the same source as the system.' },
      { name: 'On its own', summary: 'For teams that want to work differently whether or not a build is in the plan.' },
    ],
  },
  action: {
    heading: 'Request a syllabus',
    summary: 'Tell us which team and which tasks. We will send the format that fits and what a session on your real work would cover.',
    label: 'Request a syllabus',
    href: '#contact',
  },
} as const;

export const sustain = {
  id: 'sustain' as SectionId,
  eyebrow: 'Stage 3',
  title: 'Sustain',
  lead: 'Retainers, fractional leadership, and governance work keep what was built running.',
  services: [
    {
      name: 'Continuity Retainer',
      summary:
        'Keeps what we built running and improving: monitoring, model refresh, small enhancements on banked hours, a quarterly review, priority response, and continued coaching.',
    },
    {
      name: 'Fractional AI and Data Leadership',
      summary:
        'For clients that need direction and not only delivery: a named partner acts as part-time head of data and AI, attending leadership meetings, owning the roadmap, vetting vendors, and overseeing any in-house staff.',
    },
    {
      name: 'Governance and Assurance',
      summary:
        "Drawing on the partners' legal, audit, and controls experience: AI-use policies, review of vendor and data-processing terms, controls for regulated businesses, and audits of legal-operations cost.",
    },
  ] as Service[],
  facts: [
    { label: 'How long', value: 'Six-month minimum.' },
    { label: 'Who is involved', value: 'A named partner, plus your team.' },
    { label: 'How it is priced', value: 'Monthly retainer.' },
  ] as Fact[],
} as const;

export const approach = {
  id: 'approach' as SectionId,
  eyebrow: 'How we work',
  title: 'Approach',
  heading: 'What we do, in the order it happens',
  lead: 'Every engagement starts with a diagnostic. From there a client may commission a build, adopt a recommended set of tools with training for the people who will use them, or do both. Retainers, fractional leadership, and governance work keep what was built running.',
  commitments: {
    heading: 'Three things you can count on',
    items: [
      { n: '01', name: 'Partner-led', summary: 'The person you meet is the person who does the work.' },
      {
        n: '02',
        name: 'Fixed fees',
        summary: 'Fixed fees where scope can be defined; retainers where the relationship is continuous.',
      },
      {
        n: '03',
        name: 'You keep the documentation',
        summary: 'Nothing lives only in our heads: every engagement ends with a runbook and a training deck.',
      },
    ],
  },
  terms: {
    heading: 'Standard engagement terms',
    items: [
      'A master services agreement with a statement of work for each project',
      'Acceptance criteria written into every statement of work as measurable success metrics',
      'You own your deliverables and data; we retain our reusable tooling and templates',
      'A data-handling addendum: what data we access, where it is processed, which AI providers touch it, and how long it is retained',
      'A written change-order process before additional work begins',
    ],
  },
} as const;

export interface Partner {
  name: string;
  /** Name as it heads the bio card, with any suffix. */
  displayName: string;
  role: string;
  bio: string;
  credentials: string[];
  photo: { src: string; width: number; height: number; alt: string };
}

export const partners = {
  id: 'partners' as SectionId,
  eyebrow: 'Who we are',
  title: 'Partners',
  heading: 'Three partners, one practice',
  lead: 'A decision-science practitioner, a technology executive and educator, and an attorney and CPA.',
  // Firm story drafted 2026-10-25 from the partner business model; to be confirmed by all three partners.
  story:
    'Alluvial Strategy is a three-partner practice built on one observation: most owner-led businesses do not need an AI strategy. They need someone to find the two or three places where data and automation would actually pay, build them properly, and teach the team to run them. Two of us met at LSU as professor and student in the analytics program; the third has taught alongside James in the MBA program for years. We keep the firm small on purpose: the partner you meet is the partner who does the work.',
  people: [
    {
      // Drafted from public profiles on 2026-10-25; to be confirmed by Scott.
      name: 'J. Scott Fargason',
      displayName: 'J. Scott Fargason',
      role: 'Attorney, CPA, internal audit',
      bio: "Scott is a Distinguished Instructor in LSU's Flores MBA Program and holds the Lee D. and Cynthia C. Bloch Distinguished Professorship in Business Law. His career sits where law, accounting, and audit meet: he advises companies on revenue enhancement and cost reduction, has audited legal departments and outside counsel for Fortune 500 companies, and wrote the Institute of Internal Auditors' practice guides on auditing legal services and intellectual property. He has been a member of the Louisiana bar since 1991. For the firm he leads governance and assurance work, engagement terms and data-handling agreements, and the cost-management discipline that puts a number on every intervention before and after it is built.",
      credentials: ['JD and BS Finance, LSU', 'LLM International Law, Tulane', 'CPA, CMA, CIA, CFE'],
      photo: { src: '/img/team/scott-fargason.jpg', width: 250, height: 250, alt: 'Portrait of J. Scott Fargason' },
    },
    {
      // Supplied 2026-10-26.
      name: 'James Davis',
      displayName: 'James Davis, PhD',
      role: 'Technology executive and educator',
      bio: 'Dr. James Davis has taught at LSU since 2013, where he is a Professional-in-Residence in the Stephenson Department of Entrepreneurship and Information Systems. He directed the MS in Analytics program and the Stephenson Entrepreneurship Institute, and holds a PhD in Information Systems and Decision Science from LSU. Alongside teaching, he has been a co-founder and chief technology officer, leading cloud migrations, controls audits, and technology architecture. He is a retired Army Lieutenant Colonel and two-tour combat veteran (Iraq and Afghanistan) who held command at the company and battalion levels, earned the Bronze Star, and taught decision-making to senior officers. A certified PMP and SAFe Practice Consultant, he brings the firm a formal delivery methodology, architecture and security judgment, and the classroom habits behind every training format.',
      credentials: ['PhD Information Systems and Decision Science, LSU', 'PMP', 'SAFe Practice Consultant'],
      photo: { src: '/img/team/james-davis.jpg', width: 250, height: 250, alt: 'Portrait of James Davis' },
    },
    {
      // Supplied 2026-10-26.
      name: 'John Edward Schwartzenburg',
      displayName: 'John Edward Schwartzenburg',
      role: 'Decision science and engineering',
      bio: 'John Edward has worked as a decision scientist for the last decade. He has spent his career working within Fortune 50 corporations working with internal clients to resolve long-standing pain points. He has deployed predictive models, built dashboards, automated data environments, and delivered full-stack software solutions. In the last 5 years, his work has evolved to utilize AI for every step in the development process, allowing him to deliver products as a sole developer at the same rate as a full development team. For the firm, John Edward brings rich knowledge of cutting-edge technologies and how to use them effectively. His experience has taught him how to engage with clients, understand their pain points, and deliver tailored solutions at a rapid pace.',
      credentials: ['MBA, Tulane Freeman School', 'MS Analytics and BS Computer Science, LSU'],
      photo: {
        src: '/img/team/john-edward-schwartzenburg.jpg',
        width: 200,
        height: 200,
        alt: 'Portrait of John Edward Schwartzenburg',
      },
    },
  ] as Partner[],
} as const;

export const contact = {
  id: 'contact' as SectionId,
  eyebrow: 'Next step',
  title: 'Contact',
  heading: 'Start with a conversation',
  lead: 'Book a 30-minute discovery call. We will ask about your business, listen for where the time and money go, and tell you honestly whether a diagnostic is worth it.',
  response: 'Response within one business day',
  form: {
    fields: {
      name: { label: 'Full name', error: 'Please enter your name.' },
      email: { label: 'Work email', error: 'Please enter a valid email.' },
      company: { label: 'Company' },
      interest: { label: "I'm interested in", placeholder: 'Choose one' },
      message: { label: 'Tell us about your goals' },
    },
    interests: [
      'Operational Diagnostic',
      'Decision Science Build',
      'Infrastructure and Data Platform Build',
      'Workflow Automation and LLM Integration',
      'Training',
      'Retainer or Fractional Leadership',
      'Governance and Assurance',
      'Not sure yet',
    ],
    submit: 'Send message',
    // The lab has no form backend. The form validates in the browser and then says so plainly,
    // rather than showing a confirmation for a message that went nowhere.
    previewNote: 'This is a design preview, so the form is not connected yet and nothing was sent.',
  },
} as const;

/** Every section keyed by id, for menus and loops. */
export const sections = { diagnose, build, train, sustain, approach, partners, contact } as const;

export const footer = {
  line: 'Alluvial Strategy is a working name on a design preview. This page is not a public site.',
  replay: 'Replay the intro',
  lab: 'All designs',
} as const;
