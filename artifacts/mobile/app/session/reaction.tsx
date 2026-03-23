import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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
  withSpring,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";

type Phase = "ready" | "waiting" | "tap" | "done" | "early";

export default function ReactionScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ heartRate: string; bloodPressure: string }>();
  const [phase, setPhase] = useState<Phase>("ready");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scale = useSharedValue(1);
  const bgOpacity = useSharedValue(0);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const tapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const startWaiting = () => {
    setPhase("waiting");
    bgOpacity.value = withTiming(0, { duration: 200 });
    const delay = 2000 + Math.random() * 3000;
    timerRef.current = setTimeout(() => {
      setPhase("tap");
      startTimeRef.current = Date.now();
      bgOpacity.value = withTiming(1, { duration: 100 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, delay);
  };

  const handleTap = () => {
    if (phase === "ready") {
      startWaiting();
    } else if (phase === "waiting") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase("early");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else if (phase === "tap") {
      const rt = Date.now() - startTimeRef.current;
      setAttempts((prev) => {
        const updated = [...prev, rt];
        if (updated.length >= 1) {
          const avg = Math.round(
            updated.reduce((a, b) => a + b, 0) / updated.length
          );
          setReactionTime(avg);
          setPhase("done");
          bgOpacity.value = withTiming(0, { duration: 300 });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        return updated;
      });
      scale.value = withSpring(0.9, {}, () => {
        scale.value = withSpring(1);
      });
    } else if (phase === "early" || phase === "done") {
      if (phase === "early") {
        setPhase("ready");
      }
    }
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/session/assessment",
      params: {
        heartRate: params.heartRate,
        bloodPressure: params.bloodPressure,
        reactionTime: (reactionTime ?? 300).toString(),
      },
    });
  };

  const rtLabel = reactionTime
    ? reactionTime < 250
      ? "Excellent"
      : reactionTime < 350
      ? "Good"
      : reactionTime < 500
      ? "Average"
      : "Slow"
    : null;

  const rtColor = reactionTime
    ? reactionTime < 250
      ? Colors.riskLow
      : reactionTime < 350
      ? Colors.warning
      : reactionTime < 500
      ? Colors.riskModerate
      : Colors.riskHigh
    : Colors.textMuted;

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.flashBg,
          bgStyle,
        ]}
        pointerEvents="none"
      />

      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "83%" }]} />
        </View>
        <Text style={styles.stepLabel}>5 of 6</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.question}>Reaction Time Test</Text>
        <Text style={styles.subtext}>
          {phase === "ready"
            ? "Tap when the circle turns green"
            : phase === "waiting"
            ? "Wait for it..."
            : phase === "tap"
            ? "Tap NOW!"
            : phase === "early"
            ? "Too soon! Try again."
            : `Done! ${attempts.length} attempt${attempts.length !== 1 ? "s" : ""}`}
        </Text>

        <Animated.View style={[styles.tapCircleWrapper, tapStyle]}>
          <TouchableOpacity
            style={[
              styles.tapCircle,
              phase === "tap" && styles.tapCircleGo,
              phase === "waiting" && styles.tapCircleWait,
              phase === "done" && styles.tapCircleDone,
              phase === "early" && styles.tapCircleEarly,
            ]}
            onPress={handleTap}
            activeOpacity={0.9}
          >
            {phase === "ready" && (
              <Ionicons name="hand-right-outline" size={40} color={Colors.primary} />
            )}
            {phase === "waiting" && (
              <View style={styles.waitDots}>
                <View style={styles.waitDot} />
                <View style={styles.waitDot} />
                <View style={styles.waitDot} />
              </View>
            )}
            {phase === "tap" && (
              <Ionicons name="flash" size={48} color="#fff" />
            )}
            {phase === "done" && (
              <Ionicons name="checkmark" size={48} color={Colors.riskLow} />
            )}
            {phase === "early" && (
              <Ionicons name="close" size={48} color={Colors.riskHigh} />
            )}
          </TouchableOpacity>
        </Animated.View>

        {phase === "done" && reactionTime !== null && (
          <View style={styles.resultCard}>
            <Text style={[styles.rtValue, { color: rtColor }]}>
              {reactionTime}ms
            </Text>
            <View style={[styles.rtBadge, { backgroundColor: rtColor + "22" }]}>
              <Text style={[styles.rtBadgeText, { color: rtColor }]}>
                {rtLabel}
              </Text>
            </View>
            <Text style={styles.rtDesc}>
              Average reaction time is 250–350ms. This helps assess your cognitive alertness.
            </Text>
          </View>
        )}

        {phase === "early" && (
          <TouchableOpacity style={styles.retryBtn} onPress={() => setPhase("ready")}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        )}
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity
          style={[styles.nextBtn, phase !== "done" && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={phase !== "done"}
        >
          <Text style={styles.nextBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flashBg: {
    backgroundColor: Colors.riskLow,
    zIndex: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 16,
    zIndex: 1,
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
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.lightGray,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  stepLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    width: 36,
    textAlign: "right",
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 12, alignItems: "center", zIndex: 1 },
  question: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
    marginBottom: 6,
    alignSelf: "flex-start",
  },
  subtext: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 36,
    alignSelf: "flex-start",
  },
  tapCircleWrapper: {
    marginBottom: 32,
  },
  tapCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Colors.blush,
  },
  tapCircleGo: {
    backgroundColor: Colors.riskLow,
    borderColor: Colors.riskLow,
  },
  tapCircleWait: {
    backgroundColor: Colors.lightGray,
    borderColor: Colors.border,
  },
  tapCircleDone: {
    backgroundColor: Colors.softGreen,
    borderColor: Colors.sage,
  },
  tapCircleEarly: {
    backgroundColor: "#FFE8EE",
    borderColor: Colors.riskHigh,
  },
  waitDots: {
    flexDirection: "row",
    gap: 8,
  },
  waitDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.border,
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    gap: 10,
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rtValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 48,
  },
  rtBadge: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  rtBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  rtDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 17,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
  },
  retryText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },
  footer: { paddingHorizontal: 20, paddingTop: 12, zIndex: 1 },
  nextBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
