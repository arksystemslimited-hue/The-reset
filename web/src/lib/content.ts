/**
 * Site content drawn from The Reset Knowledge Base (Nov 2026).
 * Keep claims here in line with the knowledge base: no unverified EdenFlow
 * features, no institutional prices, no unconfirmed Foundation entities.
 */

export const brand = {
  name: "The Reset",
  signature: "A Space for Becoming.",
  tagline: "Your growth, in motion.",
  positioning:
    "A personal growth and development community that creates structured spaces for reflection, learning, connection and intentional action, supporting individuals and teams to grow, realign and move forward.",
  email: "thereset.startwiser@gmail.com",
  whatsappDisplay: "+254 708 649 608",
  whatsappLink: "https://wa.me/254708649608",
  membershipFee: "KES 1,000",
  // EdenFlow replaces MyReset.
  edenflowUrl: "https://edenflow-ten.vercel.app",
  paybill: "542542",
  paybillAccount: "02407742106150",
};

export type PillarId = "grow" | "discover" | "connect" | "move";

export type Pillar = {
  id: PillarId;
  name: string;
  meaning: string;
  colorVar: string;
  inkOnColor: string;
  invitation: string;
  tryThis: string;
  links: { label: string; href: string }[];
};

export const pillars: Pillar[] = [
  {
    id: "grow",
    name: "GROW",
    meaning: "Personal development, learning, capability building and intentional progress.",
    colorVar: "var(--color-grow)",
    inkOnColor: "#fff",
    invitation: "Learn in short, guided readings that end in something you do.",
    tryThis: "Open your screen-time report and name the three apps that take most of your day.",
    links: [
      { label: "The Detox Series", href: "/insights" },
      { label: "The Commons Library", href: "/insights" },
    ],
  },
  {
    id: "discover",
    name: "DISCOVER",
    meaning: "Self-awareness, exploration, identity, purpose, curiosity and new perspectives.",
    colorVar: "var(--color-discover)",
    inkOnColor: "#3a1f28",
    invitation: "Notice the patterns, assumptions and values shaping how you live.",
    tryThis: "Write down one value you hold, and one habit this week that did not reflect it.",
    links: [
      { label: "About The Reset", href: "/about" },
      { label: "Reflection reads", href: "/insights" },
    ],
  },
  {
    id: "connect",
    name: "CONNECT",
    meaning: "Community, meaningful conversations, relationships, peer learning and belonging.",
    colorVar: "var(--color-connect)",
    inkOnColor: "#3a1f28",
    invitation: "Grow alongside others through open conversations and shared practice.",
    tryThis: "Send one person a message about something you are working on, and ask how they are doing with theirs.",
    links: [
      { label: "Open conversations", href: "/conversations" },
      { label: "Community", href: "/community" },
    ],
  },
  {
    id: "move",
    name: "MOVE",
    meaning: "Turning insight into decisions, habits, commitments and action.",
    colorVar: "var(--color-move)",
    inkOnColor: "#f7f2ea",
    invitation: "Turn what you have noticed into commitments you can keep.",
    tryThis: "Choose one priority and give it 30 uninterrupted minutes today.",
    links: [
      { label: "The 30-Day Reset", href: "/30-day-reset" },
      { label: "Membership", href: "/membership" },
    ],
  },
];

/** The quarterly flagship programme. Stages belong to this programme only. */
export const flagship = {
  name: "The 30-Day Reset",
  line: "30 days. Four stages. A more intentional way forward.",
  output: "An integrated personal 90-day continuity plan.",
  cycle: { start: "2026-11-15", end: "2026-12-14" },
  stages: [
    { name: "REFLECT", question: "What needs attention?", days: [1, 7] },
    { name: "REBUILD", question: "What needs to be rebuilt?", days: [8, 14] },
    { name: "RESTORE", question: "What needs recovery?", days: [15, 21] },
    { name: "REALIGN", question: "What is my next step?", days: [22, 30] },
  ] as const,
};

export const organisations = {
  identity: "The Reset | Organisational Development & Learning",
  audiences: [
    {
      name: "Corporates and businesses",
      areas: [
        "Team Building & Alignment",
        "Personal & Professional Development",
        "Leadership Development",
        "Workplace Well-being & Resilience",
      ],
    },
    {
      name: "Churches",
      areas: [
        "Church Workers & Ministry Team Development",
        "Leadership & Stewardship Development",
        "Personal Growth & Life Development",
        "Retreats & Team Experiences",
      ],
    },
  ],
  workshops: [
    "Building Effective Teams",
    "Leading Yourself, Leading Others",
    "Navigating Change & Personal Growth",
    "Purpose, Alignment & Personal Development",
  ],
  formats: [
    "60 to 90-minute sessions",
    "Half-day workshops",
    "Full-day programmes",
    "One or two-day retreats",
    "Multi-session series",
  ],
};

/** Six beliefs behind The Reset (Knowledge Base 1.2). */
export const philosophy = [
  { title: "Growth is intentional", text: "Development requires attention, reflection and deliberate choices." },
  { title: "Awareness precedes change", text: "We recognise patterns, assumptions and gaps before we can work on them." },
  { title: "Reflection must lead to action", text: "Insight matters when it informs decisions, habits and practical steps." },
  { title: "Renewal is cyclical", text: "People and organisations benefit from recurring moments of review, rest, release and realignment." },
  { title: "Growth is relational", text: "Community, conversation and accountability strengthen individual progress." },
  { title: "Development is integrated", text: "Identity, habits, relationships, well-being, work, leadership and purpose influence one another." },
];

/** The Attention Reset: the first Detox Series sequence (Knowledge Base 4.2). */
export const detoxEditions = [
  { no: "01", title: "The Attention Economy", subtitle: "Who is programming your mind?" },
  { no: "02", title: "The Fragmented Mind", subtitle: "Learning to be present again" },
  { no: "03", title: "The Culture of Consumption", subtitle: "Are you consuming more than you are creating?" },
  { no: "04", title: "Reclaiming Your Attention", subtitle: "Building boundaries in a distracted world" },
  { no: "05", title: "From Consumer to Builder", subtitle: "Turning attention into intention and action" },
];

export const readingArc = ["Understand", "Recognise", "Reflect", "Act", "Review"];

export type PillarSection = { heading: string; body: string; href?: string; cta?: string };

/** What each pillar page offers. Only existing or established offerings. */
export const pillarSections: Record<PillarId, PillarSection[]> = {
  grow: [
    {
      heading: "The Detox Series",
      body: "A guided learning strand on attention, digital habits, consumption and personal agency. Each edition is a 5 to 7-minute read with a practical 24-hour challenge.",
      href: "/insights",
      cta: "Read the series",
    },
    {
      heading: "Reset Nuggets",
      body: "Short teachings and insights drawn from our sessions, for the moments between programmes.",
      href: "/insights",
      cta: "Browse the library",
    },
    {
      heading: "Practical guides",
      body: "Structured readings that connect ideas to action, from honest life review to sustainable habits and financial well-being.",
      href: "/insights",
      cta: "Open The Commons Library",
    },
  ],
  discover: [
    {
      heading: "About The Reset",
      body: "Who we are, why we exist, and what we are not: not therapy, counselling or a substitute for pastoral care.",
      href: "/about",
      cta: "Read our story",
    },
    {
      heading: "Reflection reads",
      body: "Writing on identity, transitions, values and patterns, and thoughtful engagement with scripture, wisdom and philosophy.",
      href: "/insights",
      cta: "Explore reflection reads",
    },
  ],
  connect: [
    {
      heading: "Open conversations",
      body: "Live, speaker-led sessions and community dialogue. Many are open to anyone who has registered for free.",
      href: "/conversations",
      cta: "See upcoming conversations",
    },
    {
      heading: "Community and circles",
      body: "Gatherings, peer learning and accountability with people working on similar things.",
      href: "/community",
      cta: "Visit the community",
    },
    {
      heading: "Member spotlights",
      body: "Real milestones from members, always shared with their consent.",
    },
  ],
  move: [
    {
      heading: "The 30-Day Reset",
      body: "Our quarterly flagship: 30 days and four stages that end in an integrated personal 90-day continuity plan.",
      href: "/30-day-reset",
      cta: "About the 30-Day Reset",
    },
    {
      heading: "Annual membership",
      body: "Free to join. Annual membership (KES 1,000/year) adds official member status and one place in the 30-Day Reset each membership year.",
      href: "/membership",
      cta: "Compare free and annual",
    },
    {
      heading: "EdenFlow",
      body: "Where you keep your growth work moving between sessions: where you stopped, and the one small next step.",
      href: "https://edenflow-ten.vercel.app",
      cta: "Open EdenFlow",
    },
  ],
};

/** Stage design for the 30-Day Reset (Knowledge Base 3.3). */
export const stageDetails = [
  {
    name: "REFLECT",
    focus: "Experiences, patterns, lessons and self-awareness.",
    questions: ["What is happening?", "What have I learned?", "What needs attention?"],
    practices: [
      "Personal inventory and life-area review",
      "Pattern recognition and reflective writing",
      "Identity, values, assumptions and lessons from experience",
      "What to retain, release or examine further",
    ],
  },
  {
    name: "REBUILD",
    focus: "Strengthening practical foundations and capabilities. This cycle focuses on financial well-being.",
    questions: ["What needs to be rebuilt?", "What skills, structures or habits are missing?"],
    practices: [
      "Review income, spending and obligations",
      "Create or improve a workable budget",
      "Emergency savings and debt-management priorities",
      "Realistic financial goals and immediate actions",
    ],
  },
  {
    name: "RESTORE",
    focus: "Health, routines, rest, sustainable habits and personal well-being.",
    questions: ["What needs recovery?", "What would make my life more sustainable?"],
    practices: [
      "Review daily routines, sleep, rest and energy",
      "Identify unsustainable habits and avoidable strain",
      "Choose realistic health and well-being practices",
      "Build routines that last beyond the programme",
    ],
  },
  {
    name: "REALIGN",
    focus: "Integrating insights, clarifying direction, priorities and intentional decisions.",
    questions: ["What matters now?", "What will I prioritise?", "What is my next step?"],
    practices: [
      "Revisit personal values and priorities",
      "Name gaps between intentions and behaviour",
      "Choose commitments and practical milestones",
      "Prepare your integrated 90-day continuity plan",
    ],
  },
];

export const flagshipOutputs = [
  "A completed reflection and self-assessment record",
  "Practical financial, well-being and personal-development actions",
  "A clearer set of priorities and commitments",
  "An integrated 90-day continuity plan",
  "A way to review your progress after the 30 days",
];

/** Free vs annual (Knowledge Base 6.3). */
export const membershipTiers = {
  free: [
    "Create your account and receive a welcome experience",
    "Community introduction and orientation",
    "Selected open conversations and introductory learning",
    "Access to clearly marked free content and experiences",
  ],
  annual: [
    "Official annual member status",
    "One place in the 30-Day Reset each membership year",
    "Selected member learning experiences and eligible discounts",
  ],
};

export const upgradeSteps = [
  { title: "Join free first", text: "Register and take part in the community before deciding anything." },
  { title: "Choose to upgrade", text: "When you are ready, upgrade below. You see the fee and benefits before paying." },
  { title: "Pay by M-Pesa", text: "Pay KES 1,000 to the Paybill and send us your M-Pesa confirmation code." },
  { title: "We verify, you're in", text: "Our team verifies the payment and confirms your membership by email. Membership runs for one year." },
];

export const membershipPromises = [
  "No automatic renewal without your explicit consent.",
  "A failed or abandoned payment never removes your free access.",
  "If your membership ends, your account and history stay.",
];

/** Institutional client journey (Knowledge Base 8.6). */
export const engagementJourney = [
  "Initial conversation",
  "Needs discovery",
  "Programme proposal",
  "Agreement",
  "Design and preparation",
  "Facilitation",
  "Evaluation and follow-up",
  "Review and next steps",
];

export const engagementGoals = [
  { id: "team", label: "Build a stronger team", workshop: "Building Effective Teams" },
  { id: "lead", label: "Develop leaders", workshop: "Leading Yourself, Leading Others" },
  { id: "change", label: "Navigate change", workshop: "Navigating Change & Personal Growth" },
  { id: "purpose", label: "Clarify purpose and alignment", workshop: "Purpose, Alignment & Personal Development" },
] as const;

/** "GROW" -> "Grow". Pillar and stage names read in sentence case on the site. */
export function sentence(name: string): string {
  return name.charAt(0) + name.slice(1).toLowerCase();
}

export function formatStageDays(days: readonly [number, number]): string {
  return `Days ${days[0]} to ${days[1]}`;
}

/** Recent community conversations, from the session posters. Real facilitators only. */
export const recentConversations = [
  {
    title: "Identity: The Journey Continues",
    question: "Who are you becoming?",
    person: "Yishai Sr.",
    role: "Founder, The Reset",
    when: "Community session, 14 December 2026",
    image: "/images/yishai-sr.webp",
    tone: "var(--color-peach)",
  },
  {
    title: "Generational Stewardship",
    question: "Becoming intentional about your future.",
    person: "Lionel Tinega",
    role: "Founder, Digital Africa Foundation",
    when: "30-Day Reset, week 4, 9 December 2026",
    image: "/images/lionel-tinega.webp",
    tone: "var(--color-clay)",
  },
];

/** Warm-graded photographs used across the site (merlot to peach duotone, so no green). */
export const pillarImages: Record<PillarId, string | null> = {
  grow: "/images/reader.jpg",
  discover: "/images/view.jpg",
  connect: "/images/circle.jpg",
  move: null,
};
