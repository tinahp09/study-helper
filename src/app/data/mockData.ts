export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "truefalse";
  question: string;
  options?: string[];
  correctAnswer: string | boolean;
  explanation: string;
}

export interface StudySession {
  id: string;
  title: string;
  source: string;
  sourceType: "pdf" | "image" | "text" | "voice";
  date: Date;
  tags: string[];
  cardCount: number;
  quizScore?: number;
}

export const MOCK_SESSION = {
  title: "Photosynthesis",
  source: "Biology Notes.pdf",
  summary: {
    shortSummary:
      "Photosynthesis is the biological process by which plants, algae, and certain bacteria convert light energy into chemical energy stored as glucose. Occurring in chloroplasts, this process requires carbon dioxide, water, and light to produce glucose and oxygen as a byproduct — forming the foundation of most food chains on Earth.",
    keyPoints: [
      "Occurs inside chloroplasts — organelles found mainly in plant leaf cells",
      "Overall equation: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂",
      "Two main stages: Light-dependent reactions & the Calvin Cycle",
      "Chlorophyll is the primary pigment that absorbs red and blue light",
      "Oxygen is released as a byproduct when water molecules are split",
      "Glucose is used for cellular respiration or stored as starch",
    ],
    mustRemember: [
      "Equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂",
      "Location: Chloroplasts (thylakoids + stroma)",
      "Light reactions → thylakoid membranes",
      "Calvin cycle → stroma",
    ],
  },
  explanations: {
    eli12:
      "Imagine plants are tiny food factories that run on sunlight! 🌱 Here's what happens: A plant sucks up water from the ground through its roots (like drinking through a straw), and grabs invisible carbon dioxide gas from the air through tiny holes in its leaves. Then the green stuff in the leaves — called chlorophyll — catches sunlight like a solar panel. Using that sunshine, the plant mixes water and CO₂ together to make sugar (its food!) and releases oxygen as a bonus. That released oxygen is exactly what you and I breathe! So basically: plants eat sunlight ☀️ and give us the air we need. Pretty cool, right?",
    normal:
      "Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy stored as glucose. It happens inside chloroplasts and has two main stages:\n\n**Stage 1 — Light-Dependent Reactions** (in thylakoid membranes): Light energy is absorbed by chlorophyll and used to split water molecules (H₂O), releasing oxygen gas (O₂). This stage also produces ATP and NADPH — energy carriers used in the next stage.\n\n**Stage 2 — Calvin Cycle** (in the stroma): CO₂ from the air is \"fixed\" into organic molecules using the ATP and NADPH from Stage 1. The end product is glucose (C₆H₁₂O₆), which the plant uses as food.\n\nThe overall equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂",
    advanced:
      "Photosynthesis involves two coupled photosystems (PSI & PSII) embedded in the thylakoid membrane. In the light-dependent reactions, **PSII** (P680) absorbs photons and undergoes photooxidation, driving the water-splitting reaction (2H₂O → 4H⁺ + 4e⁻ + O₂) via the oxygen-evolving complex (OEC). Electrons traverse the electron transport chain (plastoquinone → cytochrome b6f → plastocyanin), generating a proton-motive force that drives **ATP synthase** (chemiosmosis). **PSI** (P700) re-energizes electrons via ferredoxin, reducing NADP⁺ to NADPH through ferredoxin-NADP⁺ reductase (FNR).\n\nIn the **Calvin-Benson-Bassham cycle**, **RuBisCO** catalyzes carboxylation of ribulose-1,5-bisphosphate (RuBP) with CO₂, yielding two molecules of 3-phosphoglycerate (3-PGA). Sequential phosphorylation and reduction (using ATP and NADPH) produces glyceraldehyde-3-phosphate (G3P). RuBP regeneration via the pentose phosphate pathway completes the cycle — with 3 CO₂ cycles yielding one net triose phosphate.",
  },
  flashcards: [
    {
      id: "fc1",
      front: "What is photosynthesis?",
      back: "The process by which plants convert light energy, CO₂, and water into glucose and oxygen using chlorophyll in chloroplasts.",
    },
    {
      id: "fc2",
      front: "Where does photosynthesis take place?",
      back: "Inside chloroplasts — specifically the thylakoid membranes (light reactions) and the stroma (Calvin cycle).",
    },
    {
      id: "fc3",
      front: "Write the overall equation for photosynthesis",
      back: "6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂\n(carbon dioxide + water + light → glucose + oxygen)",
    },
    {
      id: "fc4",
      front: "What are the two main stages of photosynthesis?",
      back: "1. Light-dependent reactions — occur in thylakoid membranes, produce ATP & NADPH\n2. Calvin Cycle — occurs in stroma, uses ATP & NADPH to fix CO₂ into glucose",
    },
    {
      id: "fc5",
      front: "What is chlorophyll and what does it do?",
      back: "Chlorophyll is the green pigment in chloroplasts. It absorbs light energy (mainly red ~680nm and blue ~450nm wavelengths) to power photosynthesis.",
    },
    {
      id: "fc6",
      front: "Why is oxygen released during photosynthesis?",
      back: "Oxygen (O₂) is a byproduct of the light-dependent reactions — it is released when water molecules (H₂O) are split apart to provide electrons.",
    },
  ] as Flashcard[],
  quiz: [
    {
      id: "q1",
      type: "mcq",
      question: "Where do the light-dependent reactions of photosynthesis occur?",
      options: ["Stroma", "Thylakoid membranes", "Cell membrane", "Nucleus"],
      correctAnswer: "Thylakoid membranes",
      explanation:
        "Light-dependent reactions occur in the thylakoid membranes, where chlorophyll absorbs light and water is split.",
    },
    {
      id: "q2",
      type: "mcq",
      question: "Which gas do plants absorb during photosynthesis?",
      options: ["Oxygen (O₂)", "Nitrogen (N₂)", "Carbon Dioxide (CO₂)", "Hydrogen (H₂)"],
      correctAnswer: "Carbon Dioxide (CO₂)",
      explanation:
        "Plants absorb CO₂ from the atmosphere through stomata to use as the carbon source in the Calvin cycle.",
    },
    {
      id: "q3",
      type: "mcq",
      question: "Which molecule is the primary light-absorbing pigment in plants?",
      options: ["Glucose", "ATP", "Chlorophyll", "NADPH"],
      correctAnswer: "Chlorophyll",
      explanation:
        "Chlorophyll is the main light-harvesting pigment, absorbing red and blue light to initiate photosynthesis.",
    },
    {
      id: "q4",
      type: "mcq",
      question: "What is the main output of the Calvin Cycle?",
      options: ["Oxygen gas", "Glucose (sugar)", "Carbon dioxide", "Water"],
      correctAnswer: "Glucose (sugar)",
      explanation:
        "The Calvin Cycle uses CO₂, ATP, and NADPH to synthesize glucose through a series of enzyme-driven reactions.",
    },
    {
      id: "q5",
      type: "truefalse",
      question: "Oxygen is released as a byproduct of photosynthesis.",
      correctAnswer: true,
      explanation:
        "TRUE — O₂ is released during the light-dependent reactions when water (H₂O) molecules are split apart.",
    },
    {
      id: "q6",
      type: "truefalse",
      question: "Photosynthesis can occur equally well in complete darkness.",
      correctAnswer: false,
      explanation:
        "FALSE — Photosynthesis requires light energy. Without light, the light-dependent reactions cannot proceed.",
    },
    {
      id: "q7",
      type: "truefalse",
      question: "Chloroplasts are found in every single plant cell.",
      correctAnswer: false,
      explanation:
        "FALSE — Chloroplasts are mainly found in green, photosynthetic cells (like mesophyll cells in leaves), not in roots or other non-photosynthetic tissues.",
    },
  ] as QuizQuestion[],
};

export const MOCK_HISTORY: StudySession[] = [
  {
    id: "h1",
    title: "Photosynthesis",
    source: "Biology Notes.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 28),
    tags: ["Biology", "Exam Prep"],
    cardCount: 6,
    quizScore: 85,
  },
  {
    id: "h2",
    title: "World War II Overview",
    source: "History Chapter 5.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 27),
    tags: ["History", "Summary"],
    cardCount: 8,
    quizScore: 71,
  },
  {
    id: "h3",
    title: "Quadratic Equations",
    source: "Math Textbook.jpg",
    sourceType: "image",
    date: new Date(2026, 3, 25),
    tags: ["Math", "Flashcards"],
    cardCount: 5,
  },
  {
    id: "h4",
    title: "Cell Division & Mitosis",
    source: "Lecture Slides.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 23),
    tags: ["Biology", "Quiz"],
    cardCount: 7,
    quizScore: 92,
  },
  {
    id: "h5",
    title: "The French Revolution",
    source: "Pasted notes",
    sourceType: "text",
    date: new Date(2026, 3, 20),
    tags: ["History", "Summary"],
    cardCount: 4,
  },
  {
    id: "h6",
    title: "فتح پارس",
    source: "تاریخ ایران.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 29),
    tags: ["تاریخ", "آزمون"],
    cardCount: 9,
    quizScore: 88,
  },
  {
    id: "h7",
    title: "معادلات درجه دوم",
    source: "کتاب ریاضی.jpg",
    sourceType: "image",
    date: new Date(2026, 3, 26),
    tags: ["ریاضی", "کارت فلش"],
    cardCount: 6,
    quizScore: 94,
  },
  {
    id: "h8",
    title: "شعر حافظ",
    source: "ادبیات فارسی.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 24),
    tags: ["ادبیات", "خلاصه"],
    cardCount: 5,
  },
  {
    id: "h9",
    title: "انقلاب اسلامی ایران",
    source: "یادداشت‌های کلاسی",
    sourceType: "text",
    date: new Date(2026, 3, 22),
    tags: ["تاریخ", "آزمون"],
    cardCount: 7,
    quizScore: 76,
  },
  {
    id: "h10",
    title: "فیزیک کوانتوم",
    source: "فیزیک پیشرفته.pdf",
    sourceType: "pdf",
    date: new Date(2026, 3, 21),
    tags: ["فیزیک", "خلاصه"],
    cardCount: 8,
    quizScore: 82,
  },
  {
    id: "h11",
    title: "نکات کلاس شیمی",
    source: "ضبط کلاس.wav",
    sourceType: "voice",
    date: new Date(2026, 3, 19),
    tags: ["شیمی", "آزمون"],
    cardCount: 6,
    quizScore: 90,
  },
  {
    id: "h12",
    title: "Lecture Notes — Organic Chemistry",
    source: "lecture_recording.mp3",
    sourceType: "voice",
    date: new Date(2026, 3, 18),
    tags: ["Chemistry", "Flashcards"],
    cardCount: 5,
  },
];