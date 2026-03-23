import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useSessionStore } from "@/stores/sessionStore";
import {
  ASSESSMENT_OPTIONS,
  ASSESSMENT_QUESTIONS,
} from "@/utils/aiInsights";

export default function AssessmentScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    heartRate: string;
    bloodPressure: string;
    reactionTime: string;
  }>();
  const { assessmentAnswers, setAssessmentAnswer } = useSessionStore();
  const [current, setCurrent] = useState(0);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const allAnswered = assessmentAnswers.every((a) => a >= 0);
  const progress = (current + 1) / ASSESSMENT_QUESTIONS.length;

  const handleAnswer = (value: number) => {
    Haptics.selectionAsync();
    setAssessmentAnswer(current, value);
    if (current < ASSESSMENT_QUESTIONS.length - 1) {
      setTimeout(() => setCurrent((c) => c + 1), 300);
    }
  };

  const handleFinish = () => {
    const total = assessmentAnswers.reduce((a, b) => a + b, 0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: "/session/result",
      params: {
        heartRate: params.heartRate,
        bloodPressure: params.bloodPressure,
        reactionTime: params.reactionTime,
        assessmentScore: total.toString(),
      },
    });
  };

  const isLast = current === ASSESSMENT_QUESTIONS.length - 1;

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (current > 0) setCurrent((c) => c - 1);
            else router.back();
          }}
        >
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "100%" }]} />
        </View>
        <Text style={styles.stepLabel}>6 of 6</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionHeader}>
          <Text style={styles.questionCount}>
            Question {current + 1} of {ASSESSMENT_QUESTIONS.length}
          </Text>
          <View style={styles.questionProgress}>
            {ASSESSMENT_QUESTIONS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.questionDot,
                  i <= current && styles.questionDotDone,
                  i === current && styles.questionDotCurrent,
                ]}
              />
            ))}
          </View>
        </View>

        <Text style={styles.question}>{ASSESSMENT_QUESTIONS[current]}</Text>
        <Text style={styles.subtext}>Over the past 2 weeks</Text>

        <View style={styles.optionsGrid}>
          {ASSESSMENT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.optionBtn,
                assessmentAnswers[current] === opt.value &&
                  styles.optionBtnSelected,
              ]}
              onPress={() => handleAnswer(opt.value)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.optionRadio,
                  assessmentAnswers[current] === opt.value &&
                    styles.optionRadioSelected,
                ]}
              >
                {assessmentAnswers[current] === opt.value && (
                  <View style={styles.optionRadioDot} />
                )}
              </View>
              <Text
                style={[
                  styles.optionText,
                  assessmentAnswers[current] === opt.value &&
                    styles.optionTextSelected,
                ]}
              >
                {opt.label}
              </Text>
              <Text style={styles.optionValue}>{opt.value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {current > 0 && (
          <TouchableOpacity
            style={styles.prevBtn}
            onPress={() => setCurrent((c) => c - 1)}
          >
            <Ionicons name="chevron-back" size={16} color={Colors.textMuted} />
            <Text style={styles.prevText}>Previous question</Text>
          </TouchableOpacity>
        )}

        <View style={styles.disclaimer}>
          <Ionicons
            name="information-circle-outline"
            size={13}
            color={Colors.textLight}
          />
          <Text style={styles.disclaimerText}>
            Based on PHQ-9 screening. This is not a clinical diagnosis.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        {isLast ? (
          <TouchableOpacity
            style={[styles.nextBtn, !allAnswered && styles.nextBtnDisabled]}
            onPress={handleFinish}
            disabled={!allAnswered}
          >
            <Text style={styles.nextBtnText}>See My Results</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[
              styles.nextBtn,
              assessmentAnswers[current] < 0 && styles.nextBtnDisabled,
            ]}
            onPress={() => setCurrent((c) => c + 1)}
            disabled={assessmentAnswers[current] < 0}
          >
            <Text style={styles.nextBtnText}>Next</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        )}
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
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  questionHeader: {
    marginBottom: 24,
  },
  questionCount: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 10,
  },
  questionProgress: {
    flexDirection: "row",
    gap: 4,
  },
  questionDot: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.lightGray,
  },
  questionDotDone: {
    backgroundColor: Colors.primary + "88",
  },
  questionDotCurrent: {
    backgroundColor: Colors.primary,
  },
  question: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
    lineHeight: 28,
    marginBottom: 6,
  },
  subtext: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 24,
  },
  optionsGrid: {
    gap: 10,
    marginBottom: 20,
  },
  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  optionBtnSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.petal,
  },
  optionRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  optionRadioSelected: {
    borderColor: Colors.primary,
  },
  optionRadioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  optionText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textMuted,
    flex: 1,
  },
  optionTextSelected: {
    color: Colors.text,
  },
  optionValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.textLight,
  },
  prevBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 16,
  },
  prevText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 4,
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
    lineHeight: 16,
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
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
