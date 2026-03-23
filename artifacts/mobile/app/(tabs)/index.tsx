import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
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
import { useApp } from "@/context/AppContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, sessions, getTodaySessionCount } = useApp();

  const todayCount = getTodaySessionCount();
  const canStartSession = todayCount < 12;
  const latestSession = sessions[0];
  const last3 = sessions.slice(0, 3);

  const weekSessions = sessions.filter((s) => {
    const d = new Date(s.timestamp);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  const avgRisk =
    weekSessions.length > 0
      ? weekSessions.reduce((a, b) => a + b.riskScore, 0) / weekSessions.length
      : null;

  const riskColor = (level: string) => {
    if (level === "low") return Colors.riskLow;
    if (level === "moderate") return Colors.riskModerate;
    return Colors.riskHigh;
  };

  const handleStartSession = () => {
    if (!canStartSession) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/session/start");
  };

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {profile?.name || "Mama"} 💕
          </Text>
          <Text style={styles.greetingSubtitle}>
            {profile?.status === "pregnant" ? "Expecting" : "Postpartum"} Journey
          </Text>
        </View>
        <TouchableOpacity
          style={styles.supportBtn}
          onPress={() => router.push("/support")}
        >
          <Ionicons name="call-outline" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {latestSession && (
        <View style={styles.anyaCard}>
          <View style={styles.anyaHeader}>
            <View style={styles.anyaAvatar}>
              <Ionicons name="heart" size={18} color="#fff" />
            </View>
            <Text style={styles.anyaName}>Anya 💕</Text>
          </View>
          <Text style={styles.anyaMessage}>
            {latestSession.momBotMessage}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.startSessionBtn, !canStartSession && styles.startSessionDisabled]}
        onPress={handleStartSession}
        activeOpacity={0.8}
      >
        <View style={styles.startSessionIcon}>
          <Ionicons name="pulse" size={28} color={Colors.primary} />
        </View>
        <View style={styles.startSessionText}>
          <Text style={styles.startSessionTitle}>
            {canStartSession ? "Start Session" : "Sessions Complete"}
          </Text>
          <Text style={styles.startSessionSubtitle}>
            {canStartSession
              ? `${12 - todayCount} session${12 - todayCount === 1 ? "" : "s"} remaining today`
              : "You've completed today's sessions 💕"}
          </Text>
        </View>
        {canStartSession && (
          <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
        )}
      </TouchableOpacity>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { flex: 1 }]}>
          <Text style={styles.statValue}>{sessions.length}</Text>
          <Text style={styles.statLabel}>Total Sessions</Text>
        </View>
        <View style={[styles.statCard, { flex: 1 }]}>
          <Text style={[styles.statValue, { color: avgRisk !== null ? (avgRisk < 0.33 ? Colors.riskLow : avgRisk < 0.66 ? Colors.riskModerate : Colors.riskHigh) : Colors.textMuted }]}>
            {avgRisk !== null ? (avgRisk < 0.33 ? "Low" : avgRisk < 0.66 ? "Moderate" : "High") : "—"}
          </Text>
          <Text style={styles.statLabel}>7-day Risk</Text>
        </View>
        <View style={[styles.statCard, { flex: 1 }]}>
          <Text style={styles.statValue}>{todayCount}/12</Text>
          <Text style={styles.statLabel}>Today</Text>
        </View>
      </View>

      {last3.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
          {last3.map((s) => (
            <View key={s.id} style={styles.sessionCard}>
              <View style={styles.sessionCardLeft}>
                <View
                  style={[
                    styles.riskDot,
                    { backgroundColor: riskColor(s.riskLevel) },
                  ]}
                />
                <View>
                  <Text style={styles.sessionDate}>
                    {new Date(s.timestamp).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <Text style={styles.sessionMood}>
                    Mood:{" "}
                    {s.mood.charAt(0).toUpperCase() + s.mood.slice(1)} •{" "}
                    <Text style={{ color: riskColor(s.riskLevel) }}>
                      {s.riskLevel.charAt(0).toUpperCase() + s.riskLevel.slice(1)} Risk
                    </Text>
                  </Text>
                </View>
              </View>
              <Text style={styles.sessionHR}>{s.heartRate} bpm</Text>
            </View>
          ))}
        </>
      )}

      {sessions.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={48} color={Colors.blush} />
          <Text style={styles.emptyTitle}>Your journey begins here</Text>
          <Text style={styles.emptyText}>
            Start your first session to track your wellbeing and receive personalized insights.
          </Text>
        </View>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
  },
  greetingSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  supportBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
  },
  anyaCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  anyaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  anyaAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  anyaName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#fff",
  },
  anyaMessage: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.92)",
    lineHeight: 20,
  },
  startSessionBtn: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  startSessionDisabled: {
    opacity: 0.6,
    borderColor: Colors.lightGray,
  },
  startSessionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
  },
  startSessionText: {
    flex: 1,
  },
  startSessionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  startSessionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 3,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: "center",
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
  },
  sessionCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sessionCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  riskDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sessionDate: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.text,
  },
  sessionMood: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  sessionHR: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.textMuted,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  disclaimerBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 8,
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
});
