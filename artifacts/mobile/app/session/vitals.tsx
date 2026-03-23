import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";
import { simulateBloodPressure, simulateHeartRate } from "@/utils/riskCalculator";

export default function VitalsScreen() {
  const insets = useSafeAreaInsets();
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [bloodPressure, setBloodPressure] = useState<string | null>(null);

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handleScan = () => {
    if (scanning || done) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setScanning(true);

    scale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 400, easing: Easing.out(Easing.ease) }),
        withTiming(1.0, { duration: 400, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 400 }),
        withTiming(0.6, { duration: 400 })
      ),
      -1,
      false
    );

    setTimeout(() => {
      const hr = simulateHeartRate();
      const bp = simulateBloodPressure();
      setHeartRate(hr);
      setBloodPressure(bp);
      setScanning(false);
      setDone(true);
      scale.value = 1;
      opacity.value = 1;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 3000);
  };

  const handleNext = () => {
    if (!heartRate || !bloodPressure) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/session/reaction",
      params: { heartRate: heartRate.toString(), bloodPressure },
    });
  };

  const hrStatus = heartRate
    ? heartRate < 60
      ? { label: "Low", color: Colors.accent }
      : heartRate <= 100
      ? { label: "Normal", color: Colors.riskLow }
      : heartRate <= 120
      ? { label: "Elevated", color: Colors.warning }
      : { label: "High", color: Colors.riskHigh }
    : null;

  return (
    <View style={[styles.screen, { backgroundColor: Colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "66.4%" }]} />
        </View>
        <Text style={styles.stepLabel}>4 of 6</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.question}>Let's check your vitals</Text>
        <Text style={styles.subtext}>
          Tap the heart to simulate a reading
        </Text>

        <TouchableOpacity
          style={styles.scanCenter}
          onPress={handleScan}
          disabled={scanning || done}
          activeOpacity={0.8}
        >
          <View style={styles.scanOuter}>
            <Animated.View style={[styles.scanPulse, pulseStyle]} />
            <View style={styles.scanInner}>
              {scanning ? (
                <ActivityIndicator color={Colors.primary} size="large" />
              ) : done ? (
                <Ionicons name="checkmark" size={48} color={Colors.riskLow} />
              ) : (
                <Ionicons name="heart" size={48} color={Colors.primary} />
              )}
            </View>
          </View>
          <Text style={styles.scanHint}>
            {scanning
              ? "Scanning..."
              : done
              ? "Scan complete"
              : "Tap to scan"}
          </Text>
        </TouchableOpacity>

        {done && heartRate !== null && bloodPressure !== null && (
          <View style={styles.resultsCard}>
            <View style={styles.vitalRow}>
              <View style={styles.vitalItem}>
                <Ionicons name="heart" size={20} color={hrStatus?.color} />
                <View>
                  <Text style={styles.vitalValue}>{heartRate}</Text>
                  <Text style={styles.vitalUnit}>bpm</Text>
                </View>
                <View
                  style={[
                    styles.vitalBadge,
                    { backgroundColor: hrStatus?.color + "22" },
                  ]}
                >
                  <Text style={[styles.vitalBadgeText, { color: hrStatus?.color }]}>
                    {hrStatus?.label}
                  </Text>
                </View>
              </View>
              <View style={styles.vitalDivider} />
              <View style={styles.vitalItem}>
                <Ionicons name="pulse" size={20} color={Colors.accent} />
                <View>
                  <Text style={styles.vitalValue}>{bloodPressure}</Text>
                  <Text style={styles.vitalUnit}>mmHg</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {done && heartRate !== null && heartRate > 95 && (
          <View style={styles.breathingPrompt}>
            <Ionicons name="leaf-outline" size={20} color={Colors.sage} />
            <View style={styles.breathingText}>
              <Text style={styles.breathingTitle}>Your heart rate is elevated</Text>
              <Text style={styles.breathingSubtitle}>
                A breathing exercise may help you calm down after this session.
              </Text>
            </View>
          </View>
        )}
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) },
        ]}
      >
        <TouchableOpacity
          style={[styles.nextBtn, !done && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!done}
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
    marginBottom: 28,
  },
  scanCenter: {
    alignItems: "center",
    marginBottom: 28,
  },
  scanOuter: {
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  scanPulse: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.primary + "33",
  },
  scanInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Colors.blush,
  },
  scanHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },
  resultsCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  vitalRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  vitalItem: {
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    flexWrap: "wrap",
  },
  vitalValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: Colors.text,
  },
  vitalUnit: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  vitalBadge: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  vitalBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  vitalDivider: {
    width: 1,
    height: 48,
    backgroundColor: Colors.border,
  },
  breathingPrompt: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.softGreen,
    borderRadius: 14,
    padding: 14,
  },
  breathingText: { flex: 1 },
  breathingTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  breathingSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
    lineHeight: 17,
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
