import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Dimensions, Image, ImageBackground, StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../components/AppText";

const { height } = Dimensions.get("window");

export default function IntroScreen() {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/intro.png")}
        style={[styles.background, { height: height * 0.90 }]}
        resizeMode="cover"
      >
        {/* Gradient mờ dần ở trên */}
        <LinearGradient
          colors={["rgba(18,18,18,0.5)", "transparent"]}
          style={styles.gradientTop}
        />

        {/* Gradient mờ dần ở dưới */}
        <LinearGradient
        colors={["transparent", "rgba(18,18,18,0.95)", "rgba(18,18,18,1)"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradientBottom, { height: height * 0.5 }]}
        />


        {/* Nội dung chính */}
        <View style={styles.content}>
          <Image
            source={require("../../assets/images/logoNetflex.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <AppText style={styles.slogan}>Unlimited movies, TV shows, and more.</AppText>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/LoginScreen")}
          >
            <AppText style={styles.loginText}>Đăng Nhập</AppText>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/RegisterScreen")}>
            <AppText style={styles.createAccountText}>hoặc Tạo Tài Khoản</AppText>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  background: { flex: 1, justifyContent: "flex-end" },
  gradientTop: { position: "absolute", top: 0, left: 0, right: 0, height: height * 0.4 },
  gradientBottom: { position: "absolute", bottom: 0, left: 0, right: 0, height: height * 0.5 },
  content: { alignItems: "center", paddingHorizontal: 30, marginBottom: 60 },
  logo: { width: 180, height: 80, marginBottom: 16 },
  slogan: { color: "#fff", fontSize: 18, textAlign: "center", marginBottom: 30 },
  loginButton: { backgroundColor: "#FF6600", paddingVertical: 12, paddingHorizontal: 80, borderRadius: 8, marginBottom: 12 },
  loginText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  createAccountText: { color: "#ccc", fontSize: 14 },
});
