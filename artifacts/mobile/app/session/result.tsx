import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { useSessionStore } from "@/stores/sessionStore";
import { calculateRisk } from "@/utils/riskCalculator";
import { getAIInsight, getMomBotMessage } from "@/utils/aiInsights";

const RISK_CONFIG = {
  low: {
    color: Colors.riskLow,
    bg: Colors.softGreen,
    icon: "checkmark-circle" as const,
    label: "Low Risk",
    message: "You're doing well. Keep taking care of yourself.",
  },
  moderate: {
    color: Colors.riskModerate,
    bg: "#FFF3E0",
    icon: "alert-circle" as const,
    label: "Moderate Risk",
    message: "Some areas need attention. Please be extra gentle with yourself.",
  },
  high: {
    color: Colors.riskHigh,
    bg: "#FFE8EE",
    icon: "warning" as const,
    label: "High Risk",
    message: "Please consider reaching out to a healthcare provider or support service.",
  },
};

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    heartRate: string;
    bloodPressure: string;
    reactionTime: string;
    assessmentScore: string;
  }>();
  const { addSession, sessions } = useApp();
  const { mood, sleepHours, activityLevel, assessmentAnswers, reset } = useSessionStore();
  const [saved, setSaved] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const heartRate = parseInt(params.heartRate ?? "70");
  const bloodPressure = params.bloodPressure ?? "120/80";
  const reactionTime = parseInt(params.reactionTime ?? "300");
  const assessmentScore = Math.max(0, parseInt(params.assessmentScore ?? "0"));

  const { riskScore, riskLevel } = calculateRisk({
    mood: mood ?? "neutral",
    sleepHours,
    assessmentScore,
    reactionTime,
    heartRate,
  });

  const aiInsight = getAIInsight(riskLevel);
  const momBotMessage = getMomBotMessage(riskScore, sessions.slice(0, 3));

  const config = RISK_CONFIG[riskLevel];

  const scaleAnim = useSharedValue(0.5);
  const opacityAnim = useSharedValue(0);

  useEffect(() => {
    scaleAnim.value = withSpring(1, { damping: 12 });
    opacityAnim.value = withDelay(200, withTiming(1, { duration: 500 }));

    if (!saved) {
      setSaved(true);
      const session = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
        mood: mood ?? "neutral",
        sleepHours,
        activityLevel,
        heartRate,
        bloodPressure,
        reactionTime,
        assessmentScore,
        voicePath: "",
        riskScore,
        riskLevel,
        aiInsight,
        momBotMessage,
        timestamp: new Date().toISOString(),
      };
      addSession(session);
      reset();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
    opacity: opacityAnim.value,
  }));

  const riskPercent = Math.round(riskScore * 100);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20) + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View style={[styles.heroCard, { backgroundColor: config.bg }, heroStyle]}>
        <Ionicons name={config.icon} size={56} color={config.color} />
        <Text style={[styles.riskLabel, { color: config.color }]}>{config.label}</Text>
        <Text style={styles.riskPercent}>{riskPercent}% risk score</Text>
        <Text style={styles.riskMessage}>{config.message}</Text>
      </Animated.View>

      <View style={styles.anyaCard}>
        <View style={styles.anyaHeader}>
          <View style={styles.anyaAvatar}>
            <Ionicons name="heart" size={16} color="#fff" />
          </View>
          <Text style={styles.anyaName}>Anya 💕</Text>
        </View>
        <Text style={styles.anyaMessage}>{momBotMessage}</Text>
      </View>

      <View style={styles.insightCard}>
        <View style={styles.insightHeader}>
          <Ionicons name="sparkles" size={18} color={Colors.accent} />
          <Text style={styles.insightTitle}>AI Insight</Text>
        </View>
        <Text style={styles.insightText}>{aiInsight}</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Session Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Ionicons name="happy-outline" size={18} color={Colors.textMuted} />
            <Text style={styles.summaryLabel}>Mood</Text>
            <Text style={styles.summaryValue}>
              {(mood ?? "neutral").charAt(0).toUpperCase() + (mood ?? "neutral").slice(1)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="bed-outline" size={18} color={Colors.textMuted} />
            <Text style={styles.summaryLabel}>Sleep</Text>
            <Text style={styles.summaryValue}>{sleepHours}h</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="heart" size={18} color={Colors.riskHigh} />
            <Text style={styles.summaryLabel}>Heart Rate</Text>
            <Text style={styles.summaryValue}>{heartRate} bpm</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="pulse" size={18} color={Colors.accent} />
            <Text style={styles.summaryLabel}>BP</Text>
            <Text style={styles.summaryValue}>{bloodPressure}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="timer-outline" size={18} color={Colors.warning} />
            <Text style={styles.summaryLabel}>Reaction</Text>
            <Text style={styles.summaryValue}>{reactionTime}ms</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="clipboard-outline" size={18} color={Colors.textMuted} />
            <Text style={styles.summaryLabel}>PHQ Score</Text>
            <Text style={styles.summaryValue}>{assessmentScore}/27</Text>
          </View>
        </View>
      </View>

      {riskLevel === "high" && (
        <TouchableOpacity
          style={styles.supportBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/support");
          }}
        >
          <Ionicons name="people" size={20} color="#fff" />
          <Text style={styles.supportBtnText}>Find Support Near You</Text>
        </TouchableOpacity>
      )}

      {heartRate > 95 && (
        <TouchableOpacity
          style={styles.breathingBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/breathing");
          }}
        >
          <Ionicons name="leaf" size={18} color={Colors.sage} />
          <Text style={styles.breathingBtnText}>Try Breathing Exercise</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.sage} />
        </TouchableOpacity>
      )}

      <View style={styles.disclaimerBox}>
        <Ionicons
          name="information-circle-outline"
          size={14}
          color={Colors.textLight}
        />
        <Text style={styles.disclaimerText}>
          This app is a screening tool and not a medical diagnosis system.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.doneBtn}
        onPress={() => {
          router.replace("/(tabs)");
        }}
      >
        <Text style={styles.doneBtnText}>Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 14,
  },
  heroCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  riskLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  riskPercent: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },
  riskMessage: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    textAlign: "center",
    lineHeight: 20,
  },
  anyaCard: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    padding: 16,
  },
  anyaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  anyaAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  anyaName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "#fff",
  },
  anyaMessage: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.92)",
    lineHeight: 20,
  },
  insightCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  insightTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  insightText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    lineHeight: 21,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 14,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  summaryItem: {
    width: "30%",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: "center",
  },
  summaryValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
    textAlign: "center",
  },
  supportBtn: {
    backgroundColor: Colors.riskHigh,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  supportBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  breathingBtn: {
    backgroundColor: Colors.softGreen,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  breathingBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.text,
    flex: 1,
  },
  disclaimerBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
    lineHeight: 16,
  },
  doneBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  doneBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
