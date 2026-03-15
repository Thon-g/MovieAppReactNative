import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { userApi } from "../../api/userApi";
import { AppText } from "../../components/AppText";

const { width } = Dimensions.get("window");

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSignIn = async () => {
    try {
      const user = await userApi.login(username, password);
      if (user) {
        // Lưu trạng thái đăng nhập và thông tin user
        await AsyncStorage.setItem("isLoggedIn", "true");
        await AsyncStorage.setItem("userId", user.userId.toString());
        await AsyncStorage.setItem("userName", user.userName);
        await AsyncStorage.setItem("email", user.email ?? "");
        await AsyncStorage.setItem("profileName", user.ProfileName ?? "");
        await AsyncStorage.setItem("avatarUrl", user.AvatarUrl ?? "");
        await AsyncStorage.setItem("createdAt", user.CreatedAt ? user.CreatedAt.toISOString() : "");
        await AsyncStorage.setItem("isVip", user.isVip ? "true" : "false");

        router.replace("/(main)/HomeScreen");
      }
    } catch (e) {
      alert("Sai tên đăng nhập hoặc mật khẩu!");
    }
  };


  useEffect(() => {
      const backAction = () => {
      // Thay vì quay lại trang trước, luôn quay về IntroScreen
      AsyncStorage.setItem("isLoggedIn", "true");
      router.replace("/IntroScreen");
      return true; // chặn hành vi back mặc định
      };

      const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
      );

      return () => subscription.remove();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header logo + back */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace("/IntroScreen")}>
          <Image
            source={require("../../assets/images/arrow_left_previous.png")}
            style={styles.backIcon}
          />
        </TouchableOpacity>

        <Image
          source={require("../../assets/images/logoNetflex.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Title */}
      <AppText style={styles.title}>Đăng Nhập</AppText>

      {/* Username input */}
      <TextInput
        style={styles.input}
        placeholder="Tên đăng nhập"
        placeholderTextColor="#A9A9A9"
        value={username}
        onChangeText={setUsername}
      />

      {/* Password input */}
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        placeholderTextColor="#A9A9A9"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {/* Forgot password */}
      <TouchableOpacity>
        <AppText style={styles.forgot}>Quên Mật Khẩu?</AppText>
      </TouchableOpacity>

      {/* Sign in button */}
      <TouchableOpacity style={styles.signInButton} onPress={handleSignIn}>
        <AppText style={styles.signInText}>Đăng Nhập</AppText>
      </TouchableOpacity>

      {/* New account */}
      <TouchableOpacity onPress={() => router.push("/RegisterScreen")}>
        <AppText style={styles.newAccount}>Bạn mới đến Netflex? Đăng ký ngay.</AppText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212", // main_color
  },
  contentContainer: {
    paddingVertical: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 50,
  },
  backButton: {
  position: "absolute",
  padding: 8,
  left: 0,
},
  backIcon: {
    width: 24,
    height: 24,
    marginRight: 20,
  },
  logo: {
    width: 100,
    height: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 50,
  },
  input: {
    height: 70,
    marginHorizontal: 30,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: "#1E1E1E", // edittext_background_dark
    color: "#fff",
    fontSize: 16,
  },
  forgot: {
    color: "#A9A9A9", // Dark_grayish_red
    textAlign: "center",
    marginBottom: 30,
    fontSize: 15,
  },
  signInButton: {
    backgroundColor: "#FF6600",
    marginHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 30,
  },
  signInText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 20,
    textAlign: "center",
  },
  newAccount: {
    color: "#A9A9A9",
    textAlign: "center",
    fontSize: 15,
  },
});
