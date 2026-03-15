import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Fonts, useAppFonts } from "../utils/GlobalFonts";

export default function Index() {
  const [loading, setLoading] = useState(true);
  const fontsLoaded = useAppFonts();

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const hasSeenIntro = await AsyncStorage.getItem("hasSeenIntro");
        const isLoggedIn = await AsyncStorage.getItem("isLoggedIn");

        if (!hasSeenIntro) {
          router.replace("/(auth)/IntroScreen");
        } else if (isLoggedIn) {
          router.replace("/(main)/HomeScreen");
        } else {
          router.replace("/(auth)/LoginScreen");
        }
      } catch (e) {
        console.error("Error checking app status:", e);
      } finally {
        setLoading(false);
      }
    };

    checkFirstLaunch();
  }, []);

  if (loading || !fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={{ fontFamily: Fonts.regular, color: "#fff", marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  return null;
}
