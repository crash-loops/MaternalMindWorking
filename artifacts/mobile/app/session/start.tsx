import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const steps = [
  { icon: "happy-outline", label: "Mood", description: "How are you feeling?" },
  { icon: "bed-outline", label: "Sleep", description: "Hours of sleep last night" },
  { icon: "walk-outline", label: "Activity", description: "Today's activity level" },
  { icon: "heart-outline", label: "Vitals", description: "Heart rate & blood pressure" },
  { icon: "timer-outline", label: "Reaction", description: "Quick tap reaction test" },
  { icon: "clipboard-outline", label: "Assessment", description: "Short wellbeing questionnaire" },
];

export default function SessionStartScreen() {
  const insets = useSafeAreaInsets();
  const { getTodaySessionCount } = useApp();
  const todayCount = getTodaySessionCount();
  const canStart = todayCount < 12;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleStart = () => {
    if (!canStart) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/session/mood");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: topPad + 16,
          paddingBottom: insets.bottom + 32,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={22} color={Colors.text} />
      </TouchableOpacity>

      <View style={styles.heroSection}>
        <View style={styles.heroIcon}>
          <Ionicons name="pulse" size={40} color={Colors.primary} />
        </View>
        <Text style={styles.heroTitle}>New Session</Text>
        <Text style={styles.heroSubtitle}>
          A gentle check-in to understand how you're doing today. Takes about 5 minutes.
        </Text>
      </View>

      <View style={styles.stepsCard}>
        <Text style={styles.stepsTitle}>What we'll cover</Text>
        {steps.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={styles.stepIconCircle}>
              <Ionicons
                name={step.icon as keyof typeof Ionicons.glyphMap}
                size={18}
                color={Colors.primary}
              />
            </View>
            <View style={styles.stepInfo}>
              <Text style={styles.stepLabel}>{step.label}</Text>
              <Text style={styles.stepDesc}>{step.description}</Text>
            </View>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{i + 1}</Text>
            </View>
          </View>
        ))}
      </View>

      {!canStart && (
        <View style={styles.limitBox}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
          <Text style={styles.limitText}>
            You've completed your 12 sessions for today.{"\n"}Come back tomorrow!
          </Text>
        </View>
      )}

      <View style={styles.disclaimer}>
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
        style={[styles.startBtn, !canStart && styles.startBtnDisabled]}
        onPress={handleStart}
        disabled={!canStart}
      >
        <Text style={styles.startBtnText}>
          {canStart ? "Begin Session" : "Sessions Complete Today"}
        </Text>
        {canStart && <Ionicons name="arrow-forward" size={18} color="#fff" />}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  stepsCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  stepsTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + "88",
  },
  stepIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
  },
  stepInfo: {
    flex: 1,
  },
  stepLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  stepDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: Colors.textMuted,
  },
  limitBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.softGreen,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  limitText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
    lineHeight: 16,
  },
  startBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startBtnDisabled: {
    backgroundColor: Colors.lightGray,
  },
  startBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
