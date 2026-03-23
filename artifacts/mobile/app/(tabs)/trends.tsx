import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const { width } = Dimensions.get("window");
const chartWidth = width - 40 - 32;

const MOOD_VALUES: Record<string, number> = {
  happy: 4,
  neutral: 3,
  sad: 2,
  anxious: 1,
};

const MOOD_COLORS: Record<string, string> = {
  happy: Colors.riskLow,
  neutral: Colors.warning,
  sad: Colors.riskHigh,
  anxious: Colors.riskModerate,
};

function MiniLineChart({
  values,
  maxVal,
  minVal,
  color,
  height = 80,
}: {
  values: number[];
  maxVal: number;
  minVal: number;
  color: string;
  height?: number;
}) {
  if (values.length < 2) return null;

  const range = maxVal - minVal || 1;
  const chartH = height - 16;
  const stepX = chartWidth / (values.length - 1);

  const points = values.map((v, i) => ({
    x: i * stepX,
    y: chartH - ((v - minVal) / range) * chartH + 8,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <View style={{ width: chartWidth, height }}>
      {/* Simple SVG-like rendering using absolute positioned views */}
      {points.map((p, i) => {
        if (i === 0) return null;
        const prev = points[i - 1];
        const dx = p.x - prev.x;
        const dy = p.y - prev.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: prev.x,
              top: prev.y - 1,
              width: len,
              height: 2.5,
              backgroundColor: color,
              borderRadius: 2,
              transform: [{ rotate: `${angle}deg` }],
              transformOrigin: "left center",
            }}
          />
        );
      })}
      {points.map((p, i) => (
        <View
          key={`dot-${i}`}
          style={{
            position: "absolute",
            left: p.x - 4,
            top: p.y - 4,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: color,
            borderWidth: 2,
            borderColor: Colors.card,
          }}
        />
      ))}
    </View>
  );
}

export default function TrendsScreen() {
  const insets = useSafeAreaInsets();
  const { sessions } = useApp();

  const last7 = useMemo(
    () =>
      sessions
        .slice(0, 7)
        .reverse(),
    [sessions]
  );

  const hrValues = last7.map((s) => s.heartRate);
  const moodValues = last7.map((s) => MOOD_VALUES[s.mood] || 3);
  const riskValues = last7.map((s) => Math.round(s.riskScore * 100));
  const sleepValues = last7.map((s) => s.sleepHours);

  const avgHR =
    hrValues.length > 0
      ? Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length)
      : null;

  const avgSleep =
    sleepValues.length > 0
      ? (sleepValues.reduce((a, b) => a + b, 0) / sleepValues.length).toFixed(1)
      : null;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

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
      <Text style={styles.title}>Trends</Text>
      <Text style={styles.subtitle}>Heart Rate & Emotional Trend</Text>

      {last7.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="analytics-outline" size={56} color={Colors.blush} />
          <Text style={styles.emptyTitle}>No data yet</Text>
          <Text style={styles.emptyText}>
            Complete sessions to see your wellness trends here.
          </Text>
        </View>
      )}

      {last7.length >= 2 && (
        <>
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Ionicons name="heart" size={18} color={Colors.riskHigh} />
              <Text style={styles.chartTitle}>Heart Rate</Text>
              {avgHR !== null && (
                <Text style={styles.chartAvg}>avg {avgHR} bpm</Text>
              )}
            </View>
            <View style={styles.chartArea}>
              <MiniLineChart
                values={hrValues}
                maxVal={Math.max(...hrValues) + 5}
                minVal={Math.max(0, Math.min(...hrValues) - 5)}
                color={Colors.riskHigh}
                height={90}
              />
            </View>
            <View style={styles.chartXLabels}>
              {last7.map((s, i) => (
                <Text key={i} style={styles.xLabel}>
                  {new Date(s.timestamp).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Ionicons name="happy-outline" size={18} color={Colors.primary} />
              <Text style={styles.chartTitle}>Mood Score</Text>
            </View>
            <View style={styles.chartArea}>
              <MiniLineChart
                values={moodValues}
                maxVal={4}
                minVal={1}
                color={Colors.primary}
                height={90}
              />
            </View>
            <View style={styles.moodLegend}>
              {(["happy", "neutral", "sad", "anxious"] as const).map((m) => (
                <View key={m} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: MOOD_COLORS[m] },
                    ]}
                  />
                  <Text style={styles.legendText}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Colors.riskModerate} />
              <Text style={styles.chartTitle}>Risk Score (%)</Text>
            </View>
            <View style={styles.chartArea}>
              <MiniLineChart
                values={riskValues}
                maxVal={100}
                minVal={0}
                color={Colors.riskModerate}
                height={90}
              />
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Ionicons name="bed-outline" size={18} color={Colors.accent} />
              <Text style={styles.chartTitle}>Sleep Hours</Text>
              {avgSleep !== null && (
                <Text style={styles.chartAvg}>avg {avgSleep}h</Text>
              )}
            </View>
            <View style={styles.chartArea}>
              <MiniLineChart
                values={sleepValues}
                maxVal={12}
                minVal={0}
                color={Colors.accent}
                height={90}
              />
            </View>
          </View>
        </>
      )}

      {last7.length === 1 && (
        <View style={styles.singleSessionNote}>
          <Ionicons name="information-circle-outline" size={20} color={Colors.textMuted} />
          <Text style={styles.singleSessionText}>
            Complete at least 2 sessions to unlock trend charts.
          </Text>
        </View>
      )}

      {last7.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Wellbeing Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {avgHR !== null ? `${avgHR}` : "—"}
              </Text>
              <Text style={styles.summaryLabel}>Avg HR (bpm)</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {avgSleep !== null ? `${avgSleep}h` : "—"}
              </Text>
              <Text style={styles.summaryLabel}>Avg Sleep</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{last7.length}</Text>
              <Text style={styles.summaryLabel}>Sessions</Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 20,
  },
  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: "hidden",
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  chartTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  chartAvg: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  chartArea: {
    marginBottom: 8,
  },
  chartXLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  xLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    color: Colors.textLight,
  },
  moodLegend: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
    marginTop: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  summaryCard: {
    backgroundColor: Colors.petal,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  summaryTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
  },
  summaryValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: "center",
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
  singleSessionNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  singleSessionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    flex: 1,
  },
});
