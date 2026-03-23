import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";

type Phase = "inhale" | "hold" | "exhale" | "idle";

const PHASES: { phase: Phase; duration: number; label: string; color: string }[] = [
  { phase: "inhale", duration: 4000, label: "Breathe In", color: Colors.riskLow },
  { phase: "hold", duration: 2000, label: "Hold", color: Colors.warning },
  { phase: "exhale", duration: 6000, label: "Breathe Out", color: Colors.primary },
];

const TOTAL_DURATION = 60 * 1000;

export default function BreathingScreen() {
  const insets = useSafeAreaInsets();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(60);
  const [currentLabel, setCurrentLabel] = useState("Tap to begin");
  const [currentColor, setCurrentColor] = useState(Colors.primary);
  const [done, setDone] = useState(false);

  const scale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef = useRef(0);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: (ringScale.value - 1) * 2,
  }));

  const runPhase = (index: number, totalRemaining: number) => {
    if (totalRemaining <= 0) {
      stopBreathing(true);
      return;
    }

    const { phase: ph, duration, label, color } = PHASES[index % PHASES.length];
    setPhase(ph);
    setCurrentLabel(label);
    setCurrentColor(color);

    if (ph === "inhale") {
      scale.value = withTiming(1.4, {
        duration,
        easing: Easing.out(Easing.ease),
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (ph === "hold") {
      scale.value = scale.value;
    } else {
      scale.value = withTiming(1, {
        duration,
        easing: Easing.in(Easing.ease),
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    phaseTimerRef.current = setTimeout(() => {
      runPhase(index + 1, totalRemaining - duration);
    }, duration);
  };

  const startBreathing = () => {
    setRunning(true);
    setDone(false);
    setSeconds(60);
    phaseRef.current = 0;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    ringScale.value = withRepeat(
      withSequence(
        withTiming(1.5, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      false
    );

    runPhase(0, TOTAL_DURATION);

    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const stopBreathing = (completed = false) => {
    setRunning(false);
    setPhase("idle");
    setCurrentLabel(completed ? "Well done!" : "Tap to begin");
    if (!completed) setCurrentColor(Colors.primary);
    cancelAnimation(scale);
    cancelAnimation(ringScale);
    scale.value = withTiming(1, { duration: 300 });
    ringScale.value = withTiming(1, { duration: 300 });
    if (timerRef.current) clearInterval(timerRef.current);
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    if (completed) {
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  useEffect(() => {
    if (seconds <= 0 && running) {
      stopBreathing(true);
    }
  }, [seconds, running]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (running) stopBreathing();
            router.back();
          }}
        >
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Breathing Exercise</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.circleContainer}>
          <Animated.View style={[styles.outerRing, { borderColor: currentColor + "44" }, ringStyle]} />
          <TouchableOpacity
            onPress={running ? () => stopBreathing() : startBreathing}
            activeOpacity={0.9}
          >
            <Animated.View style={[styles.breathCircle, { backgroundColor: currentColor + "22", borderColor: currentColor }, circleStyle]}>
              <Ionicons name="leaf" size={36} color={currentColor} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <Text style={[styles.phaseLabel, { color: currentColor }]}>
          {currentLabel}
        </Text>

        {running && (
          <Text style={styles.timerText}>{seconds}s remaining</Text>
        )}

        {done && (
          <View style={styles.doneCard}>
            <Ionicons name="checkmark-circle" size={28} color={Colors.riskLow} />
            <Text style={styles.doneText}>
              Great job! You've completed a 1-minute breathing session.
            </Text>
          </View>
        )}

        {!running && !done && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>4-2-6 Breathing Technique</Text>
            <View style={styles.infoRow}>
              <View style={[styles.infoStep, { backgroundColor: Colors.softGreen }]}>
                <Text style={styles.infoNum}>4s</Text>
                <Text style={styles.infoStepLabel}>Inhale</Text>
              </View>
              <View style={[styles.infoStep, { backgroundColor: "#FFF3E0" }]}>
                <Text style={styles.infoNum}>2s</Text>
                <Text style={styles.infoStepLabel}>Hold</Text>
              </View>
              <View style={[styles.infoStep, { backgroundColor: Colors.petal }]}>
                <Text style={styles.infoNum}>6s</Text>
                <Text style={styles.infoStepLabel}>Exhale</Text>
              </View>
            </View>
            <Text style={styles.infoDesc}>
              This technique activates your parasympathetic nervous system, helping to lower your heart rate and reduce stress.
            </Text>
          </View>
        )}

        <View style={styles.disclaimer}>
          <Ionicons
            name="information-circle-outline"
            size={13}
            color={Colors.textLight}
          />
          <Text style={styles.disclaimerText}>
            This is a wellness tool. Consult your healthcare provider for medical concerns.
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: running ? Colors.lightGray : Colors.primary }]}
          onPress={running ? () => stopBreathing() : startBreathing}
        >
          <Ionicons
            name={running ? "stop" : done ? "refresh" : "play"}
            size={20}
            color={running ? Colors.textMuted : "#fff"}
          />
          <Text
            style={[
              styles.actionBtnText,
              { color: running ? Colors.textMuted : "#fff" },
            ]}
          >
            {running ? "Stop" : done ? "Repeat" : "Begin Session"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 14,
    paddingBottom: 16,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: "center",
    paddingTop: 16,
  },
  circleContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  outerRing: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
  },
  breathCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  phaseLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    marginBottom: 8,
    textAlign: "center",
  },
  timerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.textMuted,
    marginBottom: 24,
  },
  doneCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.softGreen,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    width: "100%",
  },
  doneText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    gap: 12,
  },
  infoTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  infoRow: {
    flexDirection: "row",
    gap: 10,
  },
  infoStep: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  infoNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
  },
  infoStepLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  infoDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    width: "100%",
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
    lineHeight: 16,
  },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
  actionBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
