import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import MenuItem from "../../components/MenuItem";
import Section from "../../components/Section";

export default function AccountScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [isVip, setIsVip] = useState(false);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const uName = await AsyncStorage.getItem("userName");
        const mail = await AsyncStorage.getItem("email");
        const pName = await AsyncStorage.getItem("profileName");
        const avatar = await AsyncStorage.getItem("avatarUrl");
        const created = await AsyncStorage.getItem("createdAt");
        const vip = await AsyncStorage.getItem("isVip");

        setUserName(uName || "");
        setEmail(mail || "");
        setProfileName(pName || "");
        setAvatarUrl(avatar || "");
        setCreatedAt(created || "");
        setIsVip(vip === "true");
      } catch (error) {
        console.error("Failed to load user data:", error);
      }
    };
    loadUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      router.replace("/(auth)/LoginScreen");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleEditAvatar = async () => {
    try {
      // 1. Mở picker để chọn ảnh
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const localUri = result.assets[0].uri;

        // 2. Gửi ảnh lên server (multipart/form-data)
        const userId = await AsyncStorage.getItem("userId");
        if (!userId) return;

        const formData = new FormData();
        formData.append("avatar", {
          uri: localUri,
          name: `avatar_${userId}.jpg`,
          type: "image/jpeg",
        } as any);
        formData.append("userId", userId);

        const response = await fetch("http://192.168.1.183:5212/api/User/update-avatar", {
          method: "POST",
          headers: {
            "Content-Type": "multipart/form-data",
          },
          body: formData,
        });

        const data = await response.json();
        if (data.avatarUrl) {
          const fullUrl = `http://192.168.1.183:5212${data.avatarUrl}`;
          console.log("image url:", fullUrl)
          setAvatarUrl(fullUrl);
          await AsyncStorage.setItem("avatarUrl", fullUrl);
        } else {
          alert("Cập nhật avatar thất bại");
        }

      }
    } catch (error) {
      console.error("Edit avatar failed:", error);
      alert("Có lỗi khi cập nhật avatar");
    }
  };

    const handleSubscriptionPress = async () => {
    router.push("/(auth)/Subscription");
  };


  return (
    <ScrollView style={styles.container}>
      {/* --- Hồ sơ người dùng --- */}
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Image
            source={avatarUrl ? { uri: avatarUrl } : require("../../assets/images/logo_n.png")}
            style={styles.avatar}
          />
          <TouchableOpacity style={styles.editIcon} onPress={handleEditAvatar}>
            <Ionicons name="pencil" size={16} color="#000" />
          </TouchableOpacity>
        </View>
        <Text style={styles.username}>{profileName || userName}</Text>
      </View>

      {/* --- Thông tin tài khoản --- */}
      <Section title="Thông tin tài khoản">
        <MenuItem label="Tài khoản" value={userName} />
        <MenuItem label="Email" value={email} />
        <MenuItem label="Ngày đăng ký" value={createdAt} />
      </Section>

      {/* --- Membership --- */}
      <Section title="Membership">
        <MenuItem
          label="Subscription"
          value={isVip ? "VIP" : "Free"}
          onPress={handleSubscriptionPress}
        />
      </Section>
      {/* --- Tuỳ chỉnh --- */}
      <Section title="Tùy chỉnh">
        <MenuItem label="Ngôn ngữ" value="Tiếng Việt" />
        <MenuItem label="Chủ đề" value="Dark" />
      </Section>

      {/* --- Đăng xuất --- */}
      <View style={styles.section}>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={[styles.menuLabel, { color: "#FF4B4B", textAlign: "center" }]}>
            Đăng xuất
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0c0c0c",
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: 30,
    backgroundColor: "#FF8C00",
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
  },
  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 4,
  },
  username: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    color: "#aaa",
    fontSize: 14,
    marginVertical: 6,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  menuLabel: {
    color: "#fff",
    fontSize: 16,
  },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  menuValue: {
    color: "#ccc",
    fontSize: 14,
  },
});
