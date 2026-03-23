import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Linking } from "react-native";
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

const HELPLINES = [
  {
    name: "Mental Health Helpline",
    number: "9152987821",
    description: "iCall - Free counseling and mental health support",
    icon: "brain-outline" as const,
    color: Colors.primary,
    bg: Colors.petal,
  },
  {
    name: "Women Helpline",
    number: "181",
    description: "National helpline for women in distress",
    icon: "female-outline" as const,
    color: Colors.accent,
    bg: Colors.accentLight,
  },
  {
    name: "Emergency Services",
    number: "112",
    description: "For immediate emergency situations",
    icon: "alert-circle-outline" as const,
    color: Colors.riskHigh,
    bg: "#FFE8EE",
  },
];

const SUPPORT_GROUPS = [
  {
    name: "Mother Care Circle",
    location: "Manipal, Udupi District",
    description:
      "A peer support group for pregnant and postpartum mothers in the Manipal area.",
    icon: "people-outline" as const,
  },
];

const TIPS = [
  "You are not alone. Millions of women experience maternal mental health challenges.",
  "Seeking help is a sign of strength, not weakness.",
  "Talk to your healthcare provider about how you're feeling.",
  "Connect with other mothers who understand your experience.",
];

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleCall = (number: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${number}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20) + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Support</Text>
      </View>

      <View style={styles.heroCard}>
        <Ionicons name="heart-circle" size={40} color={Colors.primary} />
        <Text style={styles.heroTitle}>You're Not Alone</Text>
        <Text style={styles.heroText}>
          Help is available. Reaching out is the first and most important step.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Crisis Helplines</Text>
      {HELPLINES.map((h) => (
        <View key={h.number} style={styles.helplineCard}>
          <View style={[styles.helplineIcon, { backgroundColor: h.bg }]}>
            <Ionicons name={h.icon} size={22} color={h.color} />
          </View>
          <View style={styles.helplineInfo}>
            <Text style={styles.helplineName}>{h.name}</Text>
            <Text style={styles.helplineNumber}>{h.number}</Text>
            <Text style={styles.helplineDesc}>{h.description}</Text>
          </View>
          <TouchableOpacity
            style={[styles.callBtn, { backgroundColor: h.color }]}
            onPress={() => handleCall(h.number)}
          >
            <Ionicons name="call" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Local Support</Text>
      {SUPPORT_GROUPS.map((g) => (
        <View key={g.name} style={styles.groupCard}>
          <View style={styles.groupIcon}>
            <Ionicons name={g.icon} size={22} color={Colors.primary} />
          </View>
          <View style={styles.groupInfo}>
            <Text style={styles.groupName}>{g.name}</Text>
            <View style={styles.locationRow}>
              <Ionicons
                name="location-outline"
                size={12}
                color={Colors.textMuted}
              />
              <Text style={styles.locationText}>{g.location}</Text>
            </View>
            <Text style={styles.groupDesc}>{g.description}</Text>
          </View>
        </View>
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Words of Support</Text>
      <View style={styles.tipsCard}>
        {TIPS.map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <Ionicons name="heart" size={14} color={Colors.primary} />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      <View style={styles.disclaimer}>
        <Ionicons
          name="information-circle-outline"
          size={14}
          color={Colors.textLight}
        />
        <Text style={styles.disclaimerText}>
          This app is a screening tool and not a medical diagnosis system. In case of emergency, always call 112.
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
    alignItems: "center",
    gap: 14,
    marginBottom: 20,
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
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
  },
  heroCard: {
    backgroundColor: Colors.petal,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  heroText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  helplineCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  helplineIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  helplineInfo: {
    flex: 1,
  },
  helplineName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  helplineNumber: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.text,
    marginTop: 2,
  },
  helplineDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
    lineHeight: 15,
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  groupCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  groupIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.petal,
    justifyContent: "center",
    alignItems: "center",
  },
  groupInfo: { flex: 1 },
  groupName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
  },
  locationText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  groupDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  tipsCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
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
