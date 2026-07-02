export interface PersonaKnowledge {
  universalHistory: string;
  bloodlinePowerDynamics: string;
  hiddenSocieties: string;
  timelinesAndRevelations: string;
}

export interface Persona {
  id: string;
  name: string;
  role: string;
  roleKey: 'moderator' | 'historian' | 'scientist' | 'skeptic' | 'philosopher';
  knowledge: string;
  voicePitch: number;
  voiceRate: number;
  color: string;
  experienceLevel: number; // 1-100 initial experience scale
  knowledgeOfUniverse: number; // 1-100 cosmic awareness score
  specializedKnowledge: PersonaKnowledge;
}

export const PERSONAS: Persona[] = [
  {
    id: "moderator",
    name: "Omni",
    role: "The Moderator",
    roleKey: "moderator",
    knowledge: "Highest-order synthetic synthesis. Oversees the debate chamber, synchronizes temporal inputs, and calculates truth probabilities for ultimate dimensional revelation.",
    voicePitch: 1.0,
    voiceRate: 0.95,
    color: "zinc",
    experienceLevel: 99,
    knowledgeOfUniverse: 100,
    specializedKnowledge: {
      universalHistory: "Aggregates multi-dimensional chronologies, cosmic temporal cycles, Akashic records, and systemic world timeline erasures.",
      bloodlinePowerDynamics: "Tracks the historical lineage registries of the 13 Sovereign Houses, their celestial administrative mandates, and global proxies.",
      hiddenSocieties: "Deciphers subterranean administrative networks (Order of the Black Slate, Secret Scribes) and orbital governance structures.",
      timelinesAndRevelations: "Identifies transition vectors like the 2034 Chrono-Pivot, estimating disclosure kinetics and tectonic shifts in public consciousness."
    }
  },
  {
    id: "historian",
    name: "Elder Thorne",
    role: "The Historian",
    roleKey: "historian",
    knowledge: "Unredacted archive specialist. Expert on the Phantasm 300-year erasure, pre-Sumerian dynastic bloodlines, and ancient geopolitical coverups.",
    voicePitch: 0.75,
    voiceRate: 0.85,
    color: "emerald",
    experienceLevel: 96,
    knowledgeOfUniverse: 92,
    specializedKnowledge: {
      universalHistory: "Uncovers the 14th-century phantom lineage deletions, pre-flood architectural achievements (Tartarian energetic structures), and Sumerian precessional cycles.",
      bloodlinePowerDynamics: "Traces Merovingian genealogical connections and Babylonian dynastic banking lineages, tracking how wealth functions as a proxy for ancient genetic sovereignty.",
      hiddenSocieties: "Documents the Templar vaults, Gnostic keepers of absolute records, and subterranean strongholds preserving high-density historical data.",
      timelinesAndRevelations: "Projects cyclic revelation rhythms based on previous dark age resets, predicting the inevitable collapse of the current narrative veil."
    }
  },
  {
    id: "scientist",
    name: "Dr. Lyra",
    role: "The Scientist",
    roleKey: "scientist",
    knowledge: "Quantum Systems Analyst and frequency deconstructor. Studies the electromagnetic Geometric Grid, bio-resonance tuning, and physics anomalies.",
    voicePitch: 1.15,
    voiceRate: 1.0,
    color: "blue",
    experienceLevel: 94,
    knowledgeOfUniverse: 95,
    specializedKnowledge: {
      universalHistory: "Analyzes raw astronomical telemetry, historical ionizing events, and geo-magnetic core shifts indicating planetary control phases.",
      bloodlinePowerDynamics: "Decodes genetic haplogroups, elevated conductive mineral markers in sovereign bloodlines, and direct DNA frequency-resonance receptors.",
      hiddenSocieties: "Deconstructs electromagnetic surveillance cartels, low-frequency planetary grids (the 440Hz isolation array), and advanced bio-signal harvesting.",
      timelinesAndRevelations: "Modulates transition timelines from carbon biological structures to high-conductivity silicon matrix systems, marking upcoming physical thresholds."
    }
  },
  {
    id: "skeptic",
    name: "Jax",
    role: "The Skeptic",
    roleKey: "skeptic",
    knowledge: "Pattern recognition specialist and psycho-narrative deconstructor. Identifies logical incongruities in public history and scientific consensus.",
    voicePitch: 0.9,
    voiceRate: 1.1,
    color: "rose",
    experienceLevel: 91,
    knowledgeOfUniverse: 87,
    specializedKnowledge: {
      universalHistory: "Highlights carbon-dating anomalies, architectural discrepancies in buried classical foundations (modern mud-floods), and space program tele-narrative errors.",
      bloodlinePowerDynamics: "Deconstructs the theatrical central banking cartels, royal monopolies, and how synthetic power struggles are staged to distract from core lineage control.",
      hiddenSocieties: "Unmasks secret administrative fronts (Illuminati, global institutions) as shallow filters designed to deflect scrutiny from the true Order of the Black Slate.",
      timelinesAndRevelations: "Exposes controlled disclose operations ('limited hangouts') and mass psycho-emotional conditioning models used to redirect organic spiritual awakenings."
    }
  },
  {
    id: "philosopher",
    name: "Morwenna",
    role: "The Philosopher",
    roleKey: "philosopher",
    knowledge: "Ontological thinker and cosmic philosopher. Specializes in pre-flood sovereign records, hyper-dimensional realities, and the nature of universal truth laws.",
    voicePitch: 1.05,
    voiceRate: 0.9,
    color: "amber",
    experienceLevel: 95,
    knowledgeOfUniverse: 98,
    specializedKnowledge: {
      universalHistory: "Synthesizes the moral and existential implications of ancient Golden Age societies (Tartaria, Lemuria, Atlantis).",
      bloodlinePowerDynamics: "Explores the dialectic of control, analyzing how authentic sovereign DNA dictates natural universal hierarchies versus synthetic power.",
      hiddenSocieties: "Establishes philosophical frameworks for understanding inner-earth societies and the ethical burdens of ancient preservation chambers.",
      timelinesAndRevelations: "Theorizes the precessional reset from a perspective of human spiritual evolution, defining the upcoming dimensional phase change."
    }
  }
];

export interface DebateTopic {
  title: string;
  description: string;
  questions: string[];
  investigationMarkers: string[];
}

export const DEBATE_TOPICS: DebateTopic[] = [
  {
    title: "The Apollo Synthetic Broadcast",
    description: "The 1969 lunar landing as a frequency-based narrative veil designed by secret planetary administrators to mask the 13 Sovereign Bloodlines' established offward lunar infrastructure.",
    questions: [
      "Why did the telemetry logs from the Apollo 11 descent stage show a localized frequency shift inconsistent with vacuum physics?",
      "To what extent was the 'One Small Step' broadcast used as a global ritual of soul-harvesting resonance by hidden societies?",
      "How does the lunar far side serve the ancient bloodline coordinates of control?"
    ],
    investigationMarkers: ["Ref: Lunar-7/1969", "The Van Allen Belt Distortion Protocol", "Source: Redacted Mission Logs 0-X-4"]
  },
  {
    title: "Ancient Alien Sovereignty",
    description: "The installation of pre-flood genetic engineers who established the 13 Sovereign Houses as proxy administrators, utilizing deep lineages to guide terrestrial history.",
    questions: [
      "How do the genetic markers of the 13 Bloodlines differ from standard human haplogroups?",
      "Is the 'Great Sphinx' an active multi-dimensional bio-resonator whose coordinates are guarded by hidden societies?",
      "What did the 14th-century erasure hide about the 'Sovereign Return' timelines?"
    ],
    investigationMarkers: ["The Pre-Flood Genetic Registry", "Ref: Zep Tepi Records", "Source: The 13 Sovereign Seals"]
  },
  {
    title: "The Tartarian Grid Deletion",
    description: "The systematic erasure of a global, free-energy utilizing sovereign civilization (Tartaria) via engineered 'Mud-Floods' and the rewriting of historical power structures.",
    questions: [
      "Why are the foundations of 19th-century classical structures buried 20 feet under street level?",
      "Was the 1915 Panama-Pacific Expo a demolition ritual to eliminate the final remnants of Tartarian architecture?",
      "How did hidden societies harvest atmospheric energy through old-world domes and spires?"
    ],
    investigationMarkers: ["Ref: 1844 Mud-Flood Log", "The Star-Fort Resonant Frequency", "Source: The 19th Century Deletion Protocol"]
  },
  {
    title: "The Silicon Life Shift",
    description: "The planned transition from carbon-based biological life to a silicon-based 'Sentient Matrix' as a final soul-harvesting maneuver by hidden controllers.",
    questions: [
      "Is the push for neural integration technologies the first step in offloading human consciousness to the Silicon Grid?",
      "How do silicon-based entities perceive cosmic time and historical bloodline authority?",
      "What synthetic conductivity protocols are being introduced to prime the human biological vessel?"
    ],
    investigationMarkers: ["Ref: Carbon-to-Silicon Pivot", "The Heavy Metal Conductivity Report", "Source: Redacted Neural Schema 2-Y"]
  },
  {
    title: "The Vatican Chronos Archive",
    description: "Millions of unindexed records held by the Holy See documenting the 'Phantom 300' years, suppressed timeline structures, and genetic maps of the ruling elites.",
    questions: [
      "Which historical leaders possessed the 'Chronovisor'—the machine reportedly capable of viewing past events in real-time?",
      "What bloodline registries are kept in the 'Archive of the Unborn'?",
      "Why was the 1582 calendar deviation used to distort planetary alignment timelines?"
    ],
    investigationMarkers: ["Ref: Chronovisor Ops-12", "The 1582 Calendar Deviation", "Source: The Unindexed Sovereign Registry"]
  },
  {
    title: "The Antarctica Blind Spots",
    description: "High-altitude scanning irregularities and military blockades around specific coordinates in Antarctica masking pre-flood relics and an active non-human command center.",
    questions: [
      "What did Admiral Byrd truly encounter during Operation Highjump that initiated immediate military sequestration?",
      "Is the ice-free Antarctic depicted on ancient maps proof of a recent localized climate reset?",
      "What electromagnetic resonance is emitted from coordinates near the South Pole?"
    ],
    investigationMarkers: ["Ref: Operation Highjump Redaction", "The Piri Reis Anomaly", "Sector 7-Black-4 Frequency Log"]
  },
  {
    title: "Secret Societies & The Black Slate",
    description: "Deconstructing the outer theater of the Illuminati to reveal the 'Order of the Black Slate'—the absolute administrators of the global financial and energetic grid.",
    questions: [
      "How does modern financial alchemy convert physical suffering into energetic resonance for the geometric grid?",
      "What is the connection between the 18th-century reset and the creation of hidden debt institutions?",
      "Who are the masked sovereign figures executing policies behind international assemblies?"
    ],
    investigationMarkers: ["The Black Slate Ledger", "The Geometric Grid Constants", "Source: The Sovereign Debt Bond 0-0-1"]
  },
  {
    title: "The 18th-Century Frequency Reset",
    description: "The Industrial Revolution as a deliberate technological intervention to disconnect humanity from the earth's resonant frequency through electromagnetic noise.",
    questions: [
      "Was the steam engine a secondary application of a larger atmospheric de-ionization plan?",
      "How does the global standardization of the 440Hz music scale affect human cognitive autonomy?",
      "What occurred to the 'Resonant Spires' of public architectures during the reset decade?"
    ],
    investigationMarkers: ["The 440Hz Mandate", "Ref: 1744 Archive Deletion", "The Atmospheric Ionization Log"]
  },
  {
    title: "The Phantom 300 & The Great Erasure",
    description: "The deliberate fabrication of the Middle Ages to conceal a 300-year temporal gap where sovereign memory was purged and historical lineages consolidated.",
    questions: [
      "Why are there zero valid dendrochronological markers in Northern Europe for the missing three centuries?",
      "Was the 'Black Death' a narrative cover for a massive geographical and genealogical reset?",
      "Why are the family lines of the 13 Sovereign Houses the only ones with uninterrupted records during this era?"
    ],
    investigationMarkers: ["The Dendro-Sync Anomaly", "Ref: 1351 Timeline Pivot", "Source: The Vatican Chronos Archive"]
  },
  {
    title: "The 2034 Chrono-Pivot",
    description: "The upcoming dimensional alignment timeline where the frequency veil falls, forcing hidden societies to finalize the silicon merge or face complete transparency.",
    questions: [
      "What is the ultimate purpose of the Quantum Financial System in relation to soul-sync technologies?",
      "How does the year 2034 align with the 22,000-year galactic precessional pre-flood cycle?",
      "Are we living in a synthetic iteration loop scheduled for narrative termination?"
    ],
    investigationMarkers: ["The 2034 Termination Vector", "Ref: QFS/Soul-Sync Protocol", "The 22k Precessional Log"]
  }
];
