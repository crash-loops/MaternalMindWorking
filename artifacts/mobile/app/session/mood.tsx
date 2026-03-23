import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useSessionStore } from "@/stores/sessionStore";
import { MoodType } from "@/utils/riskCalculator";

const MOODS: Array<{
  type: MoodType;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  bg: string;
  description: string;
}> = [
  {
    type: "happy",
    icon: "happy",
    label: "Happy",
    color: Colors.riskLow,
    bg: Colors.softGreen,
    description: "Feeling good and content",
  },
  {
    type: "neutral",
    icon: "remove-circle",
    label: "Neutral",
    color: Colors.warning,
    bg: "#FFF8E6",
    description: "Neither great nor bad",
  },
  {
    type: "sad",
    icon: "sad",
    label: "Sad",
    color: Colors.riskHigh,
    bg: "#FFE8EE",
    description: "Feeling down or tearful",
  },
  {
    type: "anxious",
    icon: "alert-circle",
    label: "Anxious",
    color: Colors.riskModerate,
    bg: "#FFF3E0",
    description: "Worried or on edge",
  },
];

export default function MoodScreen() {
  const insets = useSafeAreaInsets();
  const { setMood, mood: savedMood } = useSessionStore();
  const [selected, setSelected] = useState<MoodType | null>(savedMood);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleSelect = (type: MoodType) => {
    Haptics.selectionAsync();
    setSelected(type);
  };

  const handleNext = () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMood(selected);
    router.push("/session/sleep");
  };

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "16.6%" }]} />
        </View>
        <Text style={styles.stepLabel}>1 of 6</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.question}>How are you feeling right now?</Text>
        <Text style={styles.subtext}>
          Choose the mood that best describes you today
        </Text>

        <View style={styles.moodsGrid}>
          {MOODS.map((m) => (
            <TouchableOpacity
              key={m.type}
              style={[
                styles.moodCard,
                selected === m.type && {
                  borderColor: m.color,
                  backgroundColor: m.bg,
                },
              ]}
              onPress={() => handleSelect(m.type)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={m.icon}
                size={40}
                color={selected === m.type ? m.color : Colors.textLight}
              />
              <Text
                style={[
                  styles.moodLabel,
                  selected === m.type && { color: m.color },
                ]}
              >
                {m.label}
              </Text>
              <Text style={styles.moodDesc}>{m.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity
          style={[styles.nextBtn, !selected && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!selected}
        >
          <Text style={styles.nextBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  question: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
    marginBottom: 8,
  },
  subtext: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 28,
  },
  moodsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  moodCard: {
    width: "47%",
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  moodLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  moodDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  nextBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
