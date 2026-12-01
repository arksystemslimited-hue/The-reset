/**
 * Site content drawn from The Reset Knowledge Base (Nov 2026).
 * Keep claims here in line with the knowledge base: no unverified MyReset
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
      { label: "The four pillars", href: "/discover" },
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
      { label: "The 30-Day Reset", href: "/programmes" },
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
