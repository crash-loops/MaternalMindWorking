import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { Session } from "@/context/AppContext";

const moodIcon: Record<string, { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  happy: { name: "happy-outline", color: Colors.riskLow },
  neutral: { name: "remove-circle-outline", color: Colors.warning },
  sad: { name: "sad-outline", color: Colors.riskHigh },
  anxious: { name: "alert-circle-outline", color: Colors.riskModerate },
};

function SessionItem({ item }: { item: Session }) {
  const riskColor =
    item.riskLevel === "low"
      ? Colors.riskLow
      : item.riskLevel === "moderate"
      ? Colors.riskModerate
      : Colors.riskHigh;

  const mood = moodIcon[item.mood] ?? moodIcon.neutral;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.moodRow}>
          <Ionicons name={mood.name} size={22} color={mood.color} />
          <Text style={styles.moodText}>
            {item.mood.charAt(0).toUpperCase() + item.mood.slice(1)}
          </Text>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: riskColor + "22" }]}>
          <Text style={[styles.riskBadgeText, { color: riskColor }]}>
            {item.riskLevel.charAt(0).toUpperCase() + item.riskLevel.slice(1)}
          </Text>
        </View>
      </View>

      <Text style={styles.timestamp}>
        {new Date(item.timestamp).toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Ionicons name="bed-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.metricValue}>{item.sleepHours}h sleep</Text>
        </View>
        <View style={styles.metric}>
          <Ionicons name="heart-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.metricValue}>{item.heartRate} bpm</Text>
        </View>
        <View style={styles.metric}>
          <Ionicons name="speedometer-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.metricValue}>{item.bloodPressure}</Text>
        </View>
      </View>

      <View style={styles.insightBox}>
        <Text style={styles.insightText} numberOfLines={2}>
          {item.aiInsight}
        </Text>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { sessions } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <FlatList
      data={sessions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <SessionItem item={item} />}
      contentContainerStyle={[
        styles.list,
        {
          paddingTop: topPad + 16,
          paddingBottom: bottomPad + 100,
        },
      ]}
      scrollEnabled={sessions.length > 0}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={
        <Text style={styles.screenTitle}>Session History</Text>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={56} color={Colors.blush} />
          <Text style={styles.emptyTitle}>No sessions yet</Text>
          <Text style={styles.emptyText}>
            Complete your first session to see your history here.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
    marginBottom: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  moodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  moodText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  riskBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  riskBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  timestamp: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 12,
  },
  metric: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metricValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  insightBox: {
    backgroundColor: Colors.petal,
    borderRadius: 10,
    padding: 10,
  },
  insightText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.text,
    lineHeight: 17,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 64,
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
    lineHeight: 20,
    paddingHorizontal: 24,
  },
});
