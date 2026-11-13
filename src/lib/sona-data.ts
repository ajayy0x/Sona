export type CommMethod = "chat" | "audio" | "video";

export const CONCERNS: { id: string; label: string; group: "common" | "prd" }[] = [
  { id: "anxiety", label: "Anxiety", group: "common" },
  { id: "academic", label: "Academic Stress", group: "common" },
  { id: "relationships", label: "Relationships", group: "common" },
  { id: "depression", label: "Depression", group: "common" },
  { id: "grief", label: "Grief and Loss", group: "common" },
  { id: "self-esteem", label: "Self-esteem", group: "common" },
  { id: "trauma", label: "Trauma", group: "common" },
  { id: "career", label: "Work/Career", group: "common" },
  { id: "family", label: "Family Issues", group: "common" },
  { id: "other", label: "Other", group: "common" },
  { id: "talk", label: "Just need someone to talk to", group: "common" },
  { id: "acute-stress", label: "Acute Stress / General Anxiety", group: "prd" },
  { id: "academic-pressure", label: "Academic Performance Pressures", group: "prd" },
  { id: "situational", label: "Situational Emotional Distress", group: "prd" },
  { id: "de-escalation", label: "De-escalation / Just Need to Talk", group: "prd" },
];

export const SPECIALIZATIONS = [
  "Anxiety",
  "Academic Stress",
  "Depression",
  "Relationships",
  "Grief and Loss",
  "Trauma",
  "Self-esteem",
  "Family Issues",
  "Work/Career",
];
export const LANGUAGES = ["English", "Spanish", "French", "Yoruba", "Mandarin", "Hindi"];

export interface Therapist {
  id: string;
  alias: string;
  bio: string;
  specializations: string[];
  languages: string[];
  years: number;
  methods: CommMethod[];
  gender: "female" | "male" | "non-binary";
  availability: "today" | "week";
  rating: number;
  /** hour offsets (local) available per day index 0..6 */
  slotHours: number[];
}

export const THERAPISTS: Therapist[] = [
  {
    id: "t12",
    alias: "Therapist #12",
    bio: "LMFT with 5 years supporting students through exam seasons, transitions and relationship stress. Calm, practical, CBT-informed.",
    specializations: ["Anxiety", "Academic Stress", "Relationships"],
    languages: ["English", "Spanish"],
    years: 5,
    methods: ["chat", "audio", "video"],
    gender: "female",
    availability: "today",
    rating: 4.9,
    slotHours: [9, 11, 14, 16, 19],
  },
  {
    id: "t07",
    alias: "Therapist #07",
    bio: "Licensed clinical counselor focused on low mood, motivation and building self-compassion during university life.",
    specializations: ["Depression", "Self-esteem", "Academic Stress"],
    languages: ["English", "French"],
    years: 8,
    methods: ["chat", "video"],
    gender: "male",
    availability: "today",
    rating: 4.8,
    slotHours: [10, 13, 15, 18],
  },
  {
    id: "t23",
    alias: "Therapist #23",
    bio: "Trauma-informed psychotherapist offering gentle, paced sessions. EMDR trained. Experienced with international students.",
    specializations: ["Trauma", "Grief and Loss", "Family Issues"],
    languages: ["English", "Yoruba"],
    years: 11,
    methods: ["audio", "video"],
    gender: "female",
    availability: "week",
    rating: 4.9,
    slotHours: [8, 12, 17],
  },
  {
    id: "t31",
    alias: "Therapist #31",
    bio: "Counseling psychologist helping students navigate career decisions, burnout and imposter feelings.",
    specializations: ["Work/Career", "Anxiety", "Self-esteem"],
    languages: ["English", "Hindi"],
    years: 4,
    methods: ["chat", "audio"],
    gender: "non-binary",
    availability: "today",
    rating: 4.7,
    slotHours: [9, 12, 15, 20],
  },
  {
    id: "t44",
    alias: "Therapist #44",
    bio: "Bilingual family therapist specialising in relationships, homesickness and cultural adjustment.",
    specializations: ["Relationships", "Family Issues", "Depression"],
    languages: ["English", "Mandarin"],
    years: 7,
    methods: ["chat", "audio", "video"],
    gender: "male",
    availability: "week",
    rating: 4.8,
    slotHours: [11, 14, 18],
  },
];

export const RESOURCE_CATEGORIES = [
  "Anxiety",
  "Depression",
  "Stress",
  "Relationships",
  "Career",
  "Self-esteem",
  "Grief",
  "Sleep",
  "Mindfulness",
] as const;

export interface Resource {
  id: string;
  title: string;
  category: (typeof RESOURCE_CATEGORIES)[number];
  minutes: number;
  summary: string;
  body: string[];
}

export const RESOURCES: Resource[] = [
  {
    id: "stress-guide",
    title: "Stress reduction guide",
    category: "Stress",
    minutes: 6,
    summary: "A five-step reset you can do between lectures when everything feels like too much.",
    body: [
      "Name it: say quietly what you're feeling. Labelling an emotion lowers its intensity.",
      "Breathe 4-7-8: inhale for 4, hold for 7, exhale for 8. Repeat three times.",
      "Shrink the list: pick one task you can finish in 15 minutes and do only that.",
      "Move for two minutes — a walk to the water fountain counts.",
      "Reach out: a short message to a friend or a SONA therapist is a strength, not a weakness.",
    ],
  },
  {
    id: "sleep-mindfulness",
    title: "Sleep and mindfulness",
    category: "Sleep",
    minutes: 8,
    summary: "Wind-down routines and a body-scan practice to help you fall asleep before a big day.",
    body: [
      "Set a screen curfew 30 minutes before bed and keep your phone across the room.",
      "Try a body scan: move your attention slowly from your toes to your forehead, softening each area.",
      "If you can't sleep after 20 minutes, get up, do something calm in dim light, then try again.",
      "Keep wake-up time consistent, even on weekends — it anchors your body clock.",
    ],
  },
  {
    id: "exam-anxiety",
    title: "Exam anxiety tips",
    category: "Anxiety",
    minutes: 5,
    summary: "Practical ways to calm a racing mind before and during exams.",
    body: [
      "Reframe the racing heart: it's your body preparing to perform, not a sign of failure.",
      "Use the 5-4-3-2-1 grounding exercise if you blank: 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
      "Start with the question you know best to build momentum.",
      "After the exam, avoid post-mortems for at least an hour.",
    ],
  },
  {
    id: "low-mood",
    title: "When your mood feels heavy",
    category: "Depression",
    minutes: 7,
    summary: "Small, doable actions for days when getting out of bed feels hard.",
    body: [
      "Behavioural activation: schedule one small pleasant activity today — even five minutes.",
      "Open the curtains and get daylight within an hour of waking.",
      "Notice self-critical thoughts and ask: would I say this to a friend?",
      "If low mood lasts more than two weeks, book a session — you don't have to wait for it to get worse.",
    ],
  },
  {
    id: "healthy-boundaries",
    title: "Healthy boundaries with roommates and partners",
    category: "Relationships",
    minutes: 6,
    summary: "Scripts for honest, kind conversations that protect your energy.",
    body: [
      "Use 'I' statements: 'I feel overwhelmed when…' rather than 'You always…'.",
      "Pick a calm moment, not the middle of a conflict.",
      "Be specific about what you need and what you can offer.",
    ],
  },
  {
    id: "career-uncertainty",
    title: "Navigating career uncertainty",
    category: "Career",
    minutes: 5,
    summary: "How to make decisions when you don't know what you want yet.",
    body: [
      "Treat choices as experiments, not life sentences.",
      "Talk to three people doing work you're curious about.",
      "Notice which activities give you energy versus drain it.",
    ],
  },
  {
    id: "inner-critic",
    title: "Quieting your inner critic",
    category: "Self-esteem",
    minutes: 4,
    summary: "Self-compassion exercises backed by research.",
    body: [
      "Write down a harsh thought, then rewrite it as a supportive coach would.",
      "Keep a 'done' list alongside your to-do list.",
      "Place a hand on your chest and breathe — a simple signal of safety to your nervous system.",
    ],
  },
  {
    id: "grief-campus",
    title: "Grieving while studying",
    category: "Grief",
    minutes: 6,
    summary: "Making space for loss while keeping up with university life.",
    body: [
      "Grief isn't linear. Good days and hard days can sit side by side.",
      "Ask your university about extenuating circumstances — you don't need to explain everything.",
      "Create a small ritual to remember the person or thing you lost.",
    ],
  },
  {
    id: "five-minute-mindfulness",
    title: "Five-minute mindfulness",
    category: "Mindfulness",
    minutes: 5,
    summary: "A short guided practice for focus and calm before studying.",
    body: [
      "Sit comfortably and close your eyes or soften your gaze.",
      "Notice three breaths without changing them.",
      "When your mind wanders, gently return to the breath — that return is the practice.",
    ],
  },
];

export interface CrisisLine {
  region: string;
  name: string;
  contact: string;
  href: string;
  note?: string;
}

export const CRISIS_LINES: CrisisLine[] = [
  { region: "United States", name: "988 Suicide & Crisis Lifeline", contact: "Call or text 988", href: "tel:988", note: "24/7, free, confidential" },
  { region: "United States", name: "Emergency services", contact: "911", href: "tel:911" },
  { region: "United Kingdom", name: "Samaritans", contact: "116 123", href: "tel:116123", note: "24/7, free from any phone" },
  { region: "United Kingdom", name: "Shout crisis text line", contact: "Text SHOUT to 85258", href: "sms:85258?body=SHOUT" },
  { region: "United Kingdom", name: "Emergency services", contact: "999", href: "tel:999" },
  { region: "Europe", name: "European emergency number", contact: "112", href: "tel:112" },
  { region: "Canada", name: "Suicide Crisis Helpline", contact: "Call or text 988", href: "tel:988" },
  { region: "Australia", name: "Lifeline", contact: "13 11 14", href: "tel:131114" },
  { region: "International", name: "Find A Helpline directory", contact: "findahelpline.com", href: "https://findahelpline.com" },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "Is SONA confidential?",
    a: "Yes. Sessions are end-to-end encrypted, you appear only as a pseudonymous alias (for example Patient #4821), and your academic record is never connected to your use of SONA. Therapists are bound by professional confidentiality.",
  },
  {
    q: "How fast will I be matched?",
    a: "For immediate requests the average wait is under 5 minutes. We show an estimated wait while we find the best available therapist, and you can cancel at any time.",
  },
  {
    q: "Do I need to use my real name?",
    a: "No. You sign up with your university email to verify student status, but in sessions you are only ever shown as an alias. Therapists never see your name or email.",
  },
  {
    q: "Is SONA free for students?",
    a: "During Beta, SONA is free for students at partner universities in the US and UK. Your university covers the cost through its wellbeing partnership.",
  },
  {
    q: "How are therapists verified?",
    a: "Every therapist registers with a license number and uploads credentials. Our team checks the license against the issuing board and verifies within 48 hours before the therapist can accept any session.",
  },
  {
    q: "What happens to my chat after a session?",
    a: "Session chat history is purged when the session ends. Nobody — not SONA staff, not your therapist — can read it later. You can still see the dates of past sessions in your history.",
  },
  {
    q: "What if no therapist is available?",
    a: "You can retry matching, schedule a future session with a specific therapist, browse self-help resources, or contact emergency services if you are in danger.",
  },
  {
    q: "Is SONA a crisis service?",
    a: "No. SONA is designed for low-to-moderate intensity support. If you are in danger, call your local emergency number. SONA automatically shows emergency lines when crisis indicators are detected, but does not contact emergency services on your behalf.",
  },
];
