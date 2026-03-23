import { router } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { useApp } from "@/context/AppContext";
import { Colors } from "@/constants/colors";

export default function IndexScreen() {
  const { profile, loading } = useApp();

  useEffect(() => {
    if (loading) return;
    if (!profile || !profile.onboardingComplete) {
      router.replace("/onboarding");
    } else {
      router.replace("/(tabs)");
    }
  }, [profile, loading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
});
