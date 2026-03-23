export type MoodType = "happy" | "neutral" | "sad" | "anxious";
export type RiskLevel = "low" | "moderate" | "high";

function moodScore(mood: MoodType): number {
  const scores: Record<MoodType, number> = {
    happy: 0,
    neutral: 0.33,
    sad: 0.66,
    anxious: 1,
  };
  return scores[mood];
}

function sleepScore(hours: number): number {
  if (hours >= 7 && hours <= 9) return 0;
  if (hours >= 6 && hours < 7) return 0.25;
  if (hours >= 5 && hours < 6) return 0.5;
  if (hours > 9) return 0.3;
  return 1;
}

function reactionScore(reactionMs: number): number {
  if (reactionMs < 250) return 0;
  if (reactionMs < 350) return 0.25;
  if (reactionMs < 500) return 0.5;
  if (reactionMs < 700) return 0.75;
  return 1;
}

function heartRateFactor(hr: number): number {
  if (hr >= 60 && hr <= 85) return 0;
  if (hr > 85 && hr <= 100) return 0.3;
  if (hr > 100 && hr <= 120) return 0.6;
  if (hr > 120) return 1;
  if (hr < 60) return 0.4;
  return 0;
}

function normalizeAssessment(score: number): number {
  return Math.min(1, Math.max(0, score / 27));
}

export function calculateRisk(params: {
  mood: MoodType;
  sleepHours: number;
  assessmentScore: number;
  reactionTime: number;
  heartRate: number;
}): { riskScore: number; riskLevel: RiskLevel } {
  const { mood, sleepHours, assessmentScore, reactionTime, heartRate } = params;

  const risk =
    0.3 * moodScore(mood) +
    0.2 * sleepScore(sleepHours) +
    0.2 * normalizeAssessment(assessmentScore) +
    0.1 * reactionScore(reactionTime) +
    0.2 * heartRateFactor(heartRate);

  const clamped = Math.min(1, Math.max(0, risk));

  let riskLevel: RiskLevel;
  if (clamped < 0.33) riskLevel = "low";
  else if (clamped < 0.66) riskLevel = "moderate";
  else riskLevel = "high";

  return { riskScore: clamped, riskLevel };
}

export function simulateHeartRate(): number {
  return Math.floor(Math.random() * 40) + 65;
}

export function simulateBloodPressure(): string {
  const systolic = Math.floor(Math.random() * 30) + 105;
  const diastolic = Math.floor(Math.random() * 20) + 65;
  return `${systolic}/${diastolic}`;
}
