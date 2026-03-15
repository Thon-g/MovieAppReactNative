import { userApi } from "@/api/userApi";
import { AppText } from "@/components/AppText";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: any = {};

    if (!email.trim()) newErrors.email = "Email là bắt buộc";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Định dạng email không hợp lệ";

    if (!username.trim()) newErrors.username = "Tên đăng nhập là bắt buộc";

    if (!password.trim()) newErrors.password = "Mật khẩu là bắt buộc";
    else if (password.length < 6)
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";

    if (confirmPassword !== password)
      newErrors.confirmPassword = "Mật khẩu không khớp";

    if (!acceptedTerms)
      newErrors.terms = "Bạn chấp nhận các điều khoản và điều kiện";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateAccount = async () => {
    if (!validate()) return;

    try {
      const result = await userApi.register(email, username, password);

      if (result.message === "Username or email already exists") {
        setErrors({ username: "Tên đăng nhập hoặc email đã tồn tại" });
        return;
      }

      router.replace("/RegisterSuccessScreen");
    } catch (error: any) {
      console.error("Register error:", error);
      setErrors({ general: "Registration failed. Please try again." });
    }
  };

  useEffect(() => {
    const backAction = () => {
      router.replace("/IntroScreen");
      return true;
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/IntroScreen")}
        >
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

      <AppText style={styles.title}>ĐĂNG KÝ TÀI KHOẢN</AppText>

      {/* Email */}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#A9A9A9"
        value={email}
        onChangeText={setEmail}
      />
      {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

      {/* Username */}
      <TextInput
        style={styles.input}
        placeholder="Tên đăng nhập"
        placeholderTextColor="#A9A9A9"
        value={username}
        onChangeText={setUsername}
      />
      {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}

      {/* Password */}
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        placeholderTextColor="#A9A9A9"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

      {/* Confirm Password */}
      <TextInput
        style={styles.input}
        placeholder="Xác nhận Mật Khẩu"
        placeholderTextColor="#A9A9A9"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      {errors.confirmPassword && (
        <AppText style={styles.errorText}>{errors.confirmPassword}</AppText>
      )}

      {/* Terms */}
      <TouchableOpacity
        style={styles.termsContainer}
        onPress={() => setAcceptedTerms(!acceptedTerms)}
      >
        <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]} />
        <AppText style={styles.termsText}>Tôi chấp nhận các Điều khoản và Điều kiện</AppText>
      </TouchableOpacity>
      {errors.terms && <AppText style={styles.errorText}>{errors.terms}</AppText>}

      {/* Button */}
      <TouchableOpacity style={styles.createButton} onPress={handleCreateAccount}>
        <AppText style={styles.createText}>Tạo tài khoản</AppText>
      </TouchableOpacity>

      {errors.general && (
        <AppText style={[styles.errorText, { textAlign: "center" }]}>
          {errors.general}
        </AppText>
      )}

      <TouchableOpacity onPress={() => router.push("/LoginScreen")}>
        <AppText style={styles.loginLink}>Bạn đã có tài khoản? Đăng nhập.</AppText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  contentContainer: { paddingVertical: 40 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 50,
  },
  backButton: { position: "absolute", padding: 8, left: 0 },
  backIcon: { width: 24, height: 24 },
  logo: { width: 100, height: 48 },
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
    marginBottom: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: "#1E1E1E",
    color: "#fff",
    fontSize: 16,
  },
  errorText: {
    color: "#FF4444",
    fontSize: 13,
    marginLeft: 35,
    marginBottom: 10,
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 30,
    marginBottom: 30,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#A9A9A9",
    marginRight: 10,
  },
  checkboxChecked: { backgroundColor: "#008080", borderColor: "#00FF00" },
  termsText: { color: "#A9A9A9", fontSize: 14, flexShrink: 1 },
  createButton: {
    backgroundColor: "#FF6600",
    marginHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  createText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 20,
    textAlign: "center",
  },
  loginLink: { color: "#A9A9A9", textAlign: "center", fontSize: 15, marginTop: 20 },
});
