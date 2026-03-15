import { router } from "expo-router";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get("window");

export default function RegisterSuccessScreen() {
  return (
    <View style={styles.container}>
      {/* Ảnh minh họa thành công */}
      <Image
        source={require("../../assets/images/registration-success.png")}
        style={styles.successImage}
        resizeMode="contain"
      />

      {/* Tiêu đề */}
      <Text style={styles.title}>Đăng ký thành công!</Text>

      {/* Mô tả */}
      <Text style={styles.subtitle}>
        Tài khoản của bạn đã được tạo thành công. Bạn có thể đăng nhập và bắt đầu khám phá!
      </Text>

      {/* Nút tiếp tục */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace("/LoginScreen")}
      >
        <Text style={styles.buttonText}>Đến trang đăng nhập</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  successImage: {
    width: width * 0.6,
    height: width * 0.6,
    marginBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 16,
    color: "#A9A9A9",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#FF6600",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
