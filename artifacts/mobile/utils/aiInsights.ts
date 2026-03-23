import { RiskLevel } from "./riskCalculator";
import { Session } from "../context/AppContext";

const defaultInsights = {
  low: [
    "You're showing signs of good emotional balance today. Keep nurturing yourself with rest and gentle movement.",
    "Your wellbeing indicators look positive! Small acts of self-care like deep breaths or a warm cup of tea go a long way.",
    "You're doing wonderfully. Connecting with loved ones today can amplify those good feelings even more.",
  ],
  moderate: [
    "It seems like you've been under some stress. Small steps like slow breathing or a short walk can help ground you.",
    "Your body is carrying a lot right now. Try to carve out even 10 minutes of quiet time just for yourself today.",
    "Moderate stress is natural during this season of life. Reach out to someone you trust — sharing lightens the load.",
  ],
  high: [
    "I can see you're going through a difficult time. Please know that it's okay to ask for help — that's a sign of strength.",
    "Your wellbeing matters deeply. Consider reaching out to a healthcare provider or trusted support person today.",
    "You're not alone in this. Professional support is available and can make a meaningful difference. Please consider connecting.",
  ],
};

const momBotMessages = {
  improving: [
    "Hey Mama 💕 I noticed things are looking better today. You're making progress — one day at a time.",
    "Hello beautiful! Your numbers are trending in the right direction. Keep doing what you're doing.",
    "I see improvement since your last check-in! Your body and mind are resilient — never forget that.",
  ],
  stable: [
    "Hey Mama 💕 You're holding steady today. Consistency is its own kind of strength.",
    "Hello! Today looks similar to your last session. Small, steady steps still move you forward.",
    "You're staying consistent — and that matters more than you know. I'm rooting for you!",
  ],
  declining: [
    "Hey Mama 💕 Today feels harder than your last visit. That's okay — please reach out to someone you trust.",
    "I noticed today was tougher. Be extra gentle with yourself and consider talking to your care team.",
    "Some days are harder than others. You're still showing up — that takes courage. Please take care of yourself today.",
  ],
  first: [
    "Welcome, Mama! 💕 Thank you for taking this step to check in on your wellbeing. You matter.",
    "Hello! I'm Anya, and I'm here to support you on this journey. Your health is a priority.",
    "So glad you're here! Starting to track your wellbeing is such a meaningful act of self-care.",
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getAIInsight(riskLevel: RiskLevel): string {
  return pick(defaultInsights[riskLevel]);
}

export function getMomBotMessage(
  currentRisk: number,
  recentSessions: Session[]
): string {
  if (recentSessions.length === 0) {
    return pick(momBotMessages.first);
  }

  const lastRisk = recentSessions[0].riskScore;

  if (currentRisk < lastRisk - 0.1) return pick(momBotMessages.improving);
  if (currentRisk > lastRisk + 0.1) return pick(momBotMessages.declining);
  return pick(momBotMessages.stable);
}

export const ASSESSMENT_QUESTIONS = [
  "Over the past 2 weeks, how often have you felt down, depressed, or hopeless?",
  "How often have you had little interest or pleasure in doing things?",
  "How often have you had trouble falling or staying asleep, or sleeping too much?",
  "How often have you felt tired or had little energy?",
  "How often have you had poor appetite or been overeating?",
  "How often have you felt bad about yourself — or that you are a failure?",
  "How often have you had trouble concentrating on things?",
  "How often have you moved or spoken so slowly that other people could have noticed?",
  "How often have you had thoughts that you would be better off dead or hurting yourself?",
];

export const ASSESSMENT_OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half", value: 2 },
  { label: "Nearly every day", value: 3 },
];
