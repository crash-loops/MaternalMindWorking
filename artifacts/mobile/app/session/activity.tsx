import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useSessionStore } from "@/stores/sessionStore";

const LEVELS = [
  { label: "Rest", range: [0, 20], icon: "bed-outline" as const, color: Colors.accent, description: "Mostly resting, minimal movement" },
  { label: "Light", range: [21, 40], icon: "walk-outline" as const, color: Colors.riskLow, description: "Short walks, gentle stretches" },
  { label: "Moderate", range: [41, 60], icon: "bicycle-outline" as const, color: Colors.warning, description: "Yoga, light housework" },
  { label: "Active", range: [61, 80], icon: "fitness-outline" as const, color: Colors.riskModerate, description: "Brisk walks, swimming" },
  { label: "Vigorous", range: [81, 100], icon: "barbell-outline" as const, color: Colors.riskHigh, description: "Intense exercise" },
];

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const { setActivityLevel, activityLevel: saved } = useSessionStore();
  const [level, setLevel] = useState(saved);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const currentCategory = LEVELS.find(
    (l) => level >= l.range[0] && level <= l.range[1]
  ) ?? LEVELS[1];

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActivityLevel(level);
    router.push("/session/vitals");
  };

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "49.8%" }]} />
        </View>
        <Text style={styles.stepLabel}>3 of 6</Text>
      </View>

      <View style={styles.content}>
        <Ionicons name="body-outline" size={40} color={Colors.warning} style={styles.icon} />
        <Text style={styles.question}>How active were you today?</Text>
        <Text style={styles.subtext}>Select your overall activity level</Text>

        <View style={styles.levelsGrid}>
          {LEVELS.map((l, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.levelCard,
                level >= l.range[0] &&
                  level <= l.range[1] && {
                    borderColor: l.color,
                    backgroundColor: l.color + "18",
                  },
              ]}
              onPress={() => {
                const midpoint = Math.round((l.range[0] + l.range[1]) / 2);
                setLevel(midpoint);
                Haptics.selectionAsync();
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={l.icon}
                size={22}
                color={
                  level >= l.range[0] && level <= l.range[1]
                    ? l.color
                    : Colors.textLight
                }
              />
              <Text
                style={[
                  styles.levelLabel,
                  level >= l.range[0] && level <= l.range[1] && { color: l.color },
                ]}
              >
                {l.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.selectedInfo}>
          <View
            style={[
              styles.selectedBadge,
              { backgroundColor: currentCategory.color + "22" },
            ]}
          >
            <Ionicons
              name={currentCategory.icon}
              size={20}
              color={currentCategory.color}
            />
            <Text
              style={[styles.selectedLabel, { color: currentCategory.color }]}
            >
              {currentCategory.label} Activity ({level}%)
            </Text>
          </View>
          <Text style={styles.selectedDesc}>{currentCategory.description}</Text>
        </View>

        <View style={styles.sliderContainer}>
          <Text style={styles.sliderLabel}>Fine-tune:</Text>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderMin}>0%</Text>
            <View style={styles.sliderTrack}>
              <View
                style={[styles.sliderFill, { width: `${level}%` as any }]}
              />
              {[-20, -5, 5, 20].map((delta) => {
                const newVal = Math.min(100, Math.max(0, level + delta));
                if (newVal === level) return null;
                return (
                  <TouchableOpacity
                    key={delta}
                    style={[
                      styles.sliderHandle,
                      {
                        left: `${newVal}%` as any,
                        transform: [{ translateX: -12 }],
                      },
                    ]}
                    onPress={() => {
                      setLevel(newVal);
                      Haptics.selectionAsync();
                    }}
                  />
                );
              })}
              <View
                style={[
                  styles.sliderThumb,
                  { left: `${level}%` as any, transform: [{ translateX: -12 }] },
                ]}
              />
            </View>
            <Text style={styles.sliderMax}>100%</Text>
          </View>
          <View style={styles.sliderBtns}>
            {[-10, -5, +5, +10].map((delta) => (
              <TouchableOpacity
                key={delta}
                style={styles.sliderBtn}
                onPress={() => {
                  setLevel((prev) => Math.min(100, Math.max(0, prev + delta)));
                  Haptics.selectionAsync();
                }}
              >
                <Text style={styles.sliderBtnText}>
                  {delta > 0 ? "+" : ""}
                  {delta}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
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
    gap: 12,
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
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  icon: { marginBottom: 16 },
  question: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
    marginBottom: 6,
  },
  subtext: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 24,
  },
  levelsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  levelCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 6,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  levelLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: "center",
  },
  selectedInfo: {
    gap: 6,
    marginBottom: 24,
  },
  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start",
  },
  selectedLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  selectedDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  sliderContainer: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sliderLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  sliderMin: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    width: 28,
  },
  sliderMax: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    width: 36,
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.lightGray,
    borderRadius: 3,
    position: "relative",
    justifyContent: "center",
  },
  sliderFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 3,
    position: "absolute",
    left: 0,
  },
  sliderThumb: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.card,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    top: -9,
  },
  sliderHandle: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12,
    top: -9,
    opacity: 0,
  },
  sliderBtns: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
  },
  sliderBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
  },
  sliderBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textMuted,
  },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
  nextBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
