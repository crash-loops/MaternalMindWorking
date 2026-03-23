import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useSessionStore } from "@/stores/sessionStore";

const PRESETS = [4, 5, 6, 7, 8, 9];

export default function SleepScreen() {
  const insets = useSafeAreaInsets();
  const { setSleepHours, sleepHours: savedHours } = useSessionStore();
  const [hours, setHours] = useState(savedHours.toString());

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleNext = () => {
    const h = parseFloat(hours) || 7;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSleepHours(Math.min(24, Math.max(0, h)));
    router.push("/session/activity");
  };

  const sleepQuality = (h: number) => {
    if (h >= 7 && h <= 9) return { label: "Optimal", color: Colors.riskLow };
    if (h >= 6) return { label: "Adequate", color: Colors.warning };
    return { label: "Insufficient", color: Colors.riskHigh };
  };

  const parsedHours = parseFloat(hours) || 0;
  const quality = sleepQuality(parsedHours);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "33.2%" }]} />
        </View>
        <Text style={styles.stepLabel}>2 of 6</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconRow}>
          <Ionicons name="moon" size={40} color={Colors.accent} />
        </View>
        <Text style={styles.question}>How many hours did you sleep last night?</Text>
        <Text style={styles.subtext}>Include naps if you had any</Text>

        <View style={styles.inputCard}>
          <TextInput
            style={styles.sleepInput}
            value={hours}
            onChangeText={setHours}
            keyboardType="decimal-pad"
            placeholder="7"
            placeholderTextColor={Colors.textLight}
            selectTextOnFocus
          />
          <Text style={styles.inputUnit}>hours</Text>
        </View>

        {parsedHours > 0 && (
          <View style={[styles.qualityBadge, { backgroundColor: quality.color + "22" }]}>
            <Ionicons
              name={
                quality.label === "Optimal"
                  ? "checkmark-circle"
                  : quality.label === "Adequate"
                  ? "remove-circle"
                  : "alert-circle"
              }
              size={18}
              color={quality.color}
            />
            <Text style={[styles.qualityText, { color: quality.color }]}>
              {quality.label} sleep
            </Text>
          </View>
        )}

        <Text style={styles.presetsTitle}>Quick select:</Text>
        <View style={styles.presetsRow}>
          {PRESETS.map((h) => (
            <TouchableOpacity
              key={h}
              style={[
                styles.presetBtn,
                hours === h.toString() && styles.presetBtnActive,
              ]}
              onPress={() => {
                setHours(h.toString());
                Haptics.selectionAsync();
              }}
            >
              <Text
                style={[
                  styles.presetText,
                  hours === h.toString() && styles.presetTextActive,
                ]}
              >
                {h}h
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipBox}>
          <Ionicons name="bulb-outline" size={16} color={Colors.accent} />
          <Text style={styles.tipText}>
            7–9 hours is the recommended sleep for maternal wellness.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity
          style={[styles.nextBtn, parsedHours <= 0 && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={parsedHours <= 0}
        >
          <Text style={styles.nextBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  iconRow: {
    marginBottom: 16,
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
    marginBottom: 24,
  },
  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 20,
    gap: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  sleepInput: {
    fontFamily: "Inter_700Bold",
    fontSize: 48,
    color: Colors.text,
    flex: 1,
    padding: 0,
  },
  inputUnit: {
    fontFamily: "Inter_400Regular",
    fontSize: 18,
    color: Colors.textMuted,
  },
  qualityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start",
    marginBottom: 24,
  },
  qualityText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  presetsTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 10,
  },
  presetsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  presetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  presetBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.petal,
  },
  presetText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },
  presetTextActive: {
    color: Colors.primary,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: Colors.accentLight,
    borderRadius: 12,
    padding: 12,
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.text,
    flex: 1,
    lineHeight: 18,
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
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
