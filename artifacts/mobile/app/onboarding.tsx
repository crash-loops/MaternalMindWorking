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
import { useApp } from "@/context/AppContext";
import { Status } from "@/context/AppContext";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useApp();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);

  const canProceedStep0 = name.trim().length > 0;
  const canProceedStep1 = status !== null;
  const canProceedStep2 = date.trim().length > 0;

  const handleNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 0 && canProceedStep0) setStep(1);
    else if (step === 1 && canProceedStep1) setStep(2);
    else if (step === 2 && canProceedStep2) {
      setSaving(true);
      await saveProfile({
        name: name.trim(),
        status: status!,
        date: date.trim(),
        onboardingComplete: true,
      });
      router.replace("/(tabs)");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.logoCircle}>
            <Ionicons name="heart" size={28} color={Colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>MaternalMind</Text>
        <Text style={styles.subtitle}>
          Your gentle companion for maternal wellness
        </Text>

        <View style={styles.stepsRow}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.stepDot, step >= i && styles.stepDotActive]}
            />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>What should I call you?</Text>
            <Text style={styles.cardSubtitle}>
              Let's personalize your experience
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={Colors.textLight}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="next"
              onSubmitEditing={canProceedStep0 ? handleNext : undefined}
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Where are you in your journey?</Text>
            <Text style={styles.cardSubtitle}>
              This helps us tailor your experience
            </Text>
            <TouchableOpacity
              style={[
                styles.optionBtn,
                status === "pregnant" && styles.optionBtnActive,
              ]}
              onPress={() => {
                setStatus("pregnant");
                Haptics.selectionAsync();
              }}
            >
              <Ionicons
                name="heart-circle"
                size={24}
                color={status === "pregnant" ? Colors.primary : Colors.textLight}
              />
              <Text
                style={[
                  styles.optionText,
                  status === "pregnant" && styles.optionTextActive,
                ]}
              >
                Pregnant
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionBtn,
                status === "postpartum" && styles.optionBtnActive,
              ]}
              onPress={() => {
                setStatus("postpartum");
                Haptics.selectionAsync();
              }}
            >
              <Ionicons
                name="body"
                size={24}
                color={
                  status === "postpartum" ? Colors.primary : Colors.textLight
                }
              />
              <Text
                style={[
                  styles.optionText,
                  status === "postpartum" && styles.optionTextActive,
                ]}
              >
                Postpartum
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {status === "pregnant"
                ? "What is your expected due date?"
                : "When did you give birth?"}
            </Text>
            <Text style={styles.cardSubtitle}>Enter as MM/DD/YYYY</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 06/15/2025"
              placeholderTextColor={Colors.textLight}
              value={date}
              onChangeText={setDate}
              keyboardType="numeric"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={canProceedStep2 ? handleNext : undefined}
            />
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
          style={[
            styles.nextBtn,
            (!canProceedStep0 && step === 0) ||
            (!canProceedStep1 && step === 1) ||
            (!canProceedStep2 && step === 2)
              ? styles.nextBtnDisabled
              : null,
          ]}
          onPress={handleNext}
          disabled={saving}
        >
          <Text style={styles.nextBtnText}>
            {step === 2 ? "Get Started" : "Continue"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  headerRow: {
    alignItems: "center",
    marginBottom: 16,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 32,
  },
  stepsRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginBottom: 32,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  stepDotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    backgroundColor: Colors.surface,
  },
  optionBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.petal,
  },
  optionText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: Colors.textMuted,
  },
  optionTextActive: {
    color: Colors.primary,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
    lineHeight: 16,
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
