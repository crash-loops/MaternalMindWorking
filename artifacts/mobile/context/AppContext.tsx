import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Status = "pregnant" | "postpartum";

export interface UserProfile {
  status: Status;
  date: string;
  name: string;
  onboardingComplete: boolean;
}

export interface Session {
  id: string;
  mood: "happy" | "neutral" | "sad" | "anxious";
  sleepHours: number;
  activityLevel: number;
  heartRate: number;
  bloodPressure: string;
  reactionTime: number;
  assessmentScore: number;
  voicePath: string;
  riskScore: number;
  riskLevel: "low" | "moderate" | "high";
  aiInsight: string;
  momBotMessage: string;
  timestamp: string;
}

interface AppContextType {
  profile: UserProfile | null;
  sessions: Session[];
  saveProfile: (p: UserProfile) => Promise<void>;
  addSession: (s: Session) => Promise<void>;
  getTodaySessionCount: () => number;
  loading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

const PROFILE_KEY = "mm_profile";
const SESSIONS_KEY = "mm_sessions";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [rawProfile, rawSessions] = await Promise.all([
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(SESSIONS_KEY),
        ]);
        if (rawProfile) setProfile(JSON.parse(rawProfile));
        if (rawSessions) setSessions(JSON.parse(rawSessions));
      } catch (_) {}
      setLoading(false);
    })();
  }, []);

  const saveProfile = useCallback(async (p: UserProfile) => {
    setProfile(p);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  }, []);

  const addSession = useCallback(async (s: Session) => {
    setSessions((prev) => {
      const updated = [s, ...prev];
      AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getTodaySessionCount = useCallback(() => {
    const today = new Date().toDateString();
    return sessions.filter(
      (s) => new Date(s.timestamp).toDateString() === today
    ).length;
  }, [sessions]);

  return (
    <AppContext.Provider
      value={{ profile, sessions, saveProfile, addSession, getTodaySessionCount, loading }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
