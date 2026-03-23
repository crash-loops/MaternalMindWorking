import { create } from "zustand";
import { MoodType } from "@/utils/riskCalculator";

interface SessionState {
  mood: MoodType | null;
  sleepHours: number;
  activityLevel: number;
  assessmentAnswers: number[];
  setMood: (mood: MoodType) => void;
  setSleepHours: (h: number) => void;
  setActivityLevel: (level: number) => void;
  setAssessmentAnswer: (index: number, value: number) => void;
  reset: () => void;
}

const initialState = {
  mood: null as MoodType | null,
  sleepHours: 7,
  activityLevel: 50,
  assessmentAnswers: Array(9).fill(-1) as number[],
};

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,
  setMood: (mood) => set({ mood }),
  setSleepHours: (sleepHours) => set({ sleepHours }),
  setActivityLevel: (activityLevel) => set({ activityLevel }),
  setAssessmentAnswer: (index, value) =>
    set((state) => {
      const updated = [...state.assessmentAnswers];
      updated[index] = value;
      return { assessmentAnswers: updated };
    }),
  reset: () => set(initialState),
}));
