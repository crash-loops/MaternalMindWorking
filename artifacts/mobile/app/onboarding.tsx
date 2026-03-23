import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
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

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useApp();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);

  const defaultDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d;
  })();

  const canProceedStep0 = name.trim().length > 0;
  const canProceedStep1 = status !== null;
  const canProceedStep2 = selectedDate !== null;

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === "android") setShowPicker(false);
    if (date) setSelectedDate(date);
  };

  const handleConfirmDate = () => {
    if (!selectedDate) setSelectedDate(defaultDate);
    setShowPicker(false);
  };

  const handleNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 0 && canProceedStep0) setStep(1);
    else if (step === 1 && canProceedStep1) setStep(2);
    else if (step === 2 && canProceedStep2) {
      setSaving(true);
      await saveProfile({
        name: name.trim(),
        status: status!,
        date: formatDate(selectedDate!),
        onboardingComplete: true,
      });
      router.replace("/(tabs)");
    }
  };

  const isWeb = Platform.OS === "web";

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
            <Text style={styles.cardSubtitle}>
              Tap the calendar to select a date
            </Text>

            <TouchableOpacity
              style={[
                styles.dateBtn,
                selectedDate ? styles.dateBtnSelected : null,
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setShowPicker(true);
              }}
            >
              <Ionicons
                name="calendar-outline"
                size={20}
                color={selectedDate ? Colors.primary : Colors.textLight}
              />
              <Text
                style={[
                  styles.dateBtnText,
                  selectedDate ? styles.dateBtnTextSelected : null,
                ]}
              >
                {selectedDate ? formatDate(selectedDate) : "Select a date"}
              </Text>
              <Ionicons
                name="chevron-down"
                size={16}
                color={selectedDate ? Colors.primary : Colors.textLight}
              />
            </TouchableOpacity>

            {isWeb && showPicker && (
              <View style={styles.webPickerWrapper}>
                <DateTimePicker
                  value={selectedDate ?? defaultDate}
                  mode="date"
                  display="inline"
                  onChange={handleDateChange}
                  themeVariant="light"
                  accentColor={Colors.primary}
                  style={{ width: "100%" } as any}
                />
                <TouchableOpacity
                  style={styles.confirmDateBtn}
                  onPress={handleConfirmDate}
                >
                  <Text style={styles.confirmDateBtnText}>Confirm Date</Text>
                </TouchableOpacity>
              </View>
            )}

            {!isWeb && Platform.OS === "android" && showPicker && (
              <DateTimePicker
                value={selectedDate ?? defaultDate}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}

            {!isWeb && Platform.OS === "ios" && (
              <Modal
                visible={showPicker}
                transparent
                animationType="slide"
                onRequestClose={() => setShowPicker(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.modalSheet}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Select Date</Text>
                      <TouchableOpacity onPress={handleConfirmDate}>
                        <Text style={styles.modalDone}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedDate ?? defaultDate}
                      mode="date"
                      display="spinner"
                      onChange={handleDateChange}
                      textColor={Colors.text}
                    />
                  </View>
                </View>
              </Modal>
            )}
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
  dateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.surface,
  },
  dateBtnSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.petal,
  },
  dateBtnText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.textLight,
    flex: 1,
  },
  dateBtnTextSelected: {
    color: Colors.text,
    fontFamily: "Inter_500Medium",
  },
  webPickerWrapper: {
    marginTop: 16,
    alignItems: "center",
    gap: 12,
  },
  confirmDateBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignSelf: "stretch",
    alignItems: "center",
  },
  confirmDateBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#fff",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  modalDone: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.primary,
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
