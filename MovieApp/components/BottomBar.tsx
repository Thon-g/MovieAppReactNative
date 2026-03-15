import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Keyboard, Text, TouchableOpacity } from "react-native";

interface TabItemProps {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}

const TABS = [
  { icon: "home-outline", label: "Home", route: "/(main)/HomeScreen" },
  { icon: "bookmark-outline", label: "My Lists", route: "/(main)/MyListScreen" },
  { icon: "grid-outline", label: "Explore", route: "/(main)/ExploreScreen" },
  { icon: "person-circle-outline", label: "Account", route: "/(main)/AccountScreen" },
];

const TabItem: React.FC<TabItemProps> = ({ icon, label, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6 }}
    activeOpacity={0.8}
  >
    <Ionicons name={icon as any} size={24} color={active ? "#5BC0BE" : "#FFFFFF"} />
    <Text style={{ color: active ? "#5BC0BE" : "#FFFFFF", fontSize: 12, marginTop: 2 }}>
      {label}
    </Text>
  </TouchableOpacity>
);

const BottomTabs = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidHide", () => setVisible(true));
    const hide = Keyboard.addListener("keyboardDidShow", () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : 100,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
  }, [visible, slideAnim]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        flexDirection: "row",
        backgroundColor: "#1F1F1F",
        borderTopWidth: 0.3,
        borderColor: "#222",
        transform: [{ translateY: slideAnim }],
      }}
    >
      {TABS.map((tab) => (
        <TabItem
          key={tab.route}
          icon={tab.icon}
          label={tab.label}
          active={pathname === tab.route}
          onPress={() => pathname !== tab.route && router.push(tab.route as any)}
        />
      ))}
    </Animated.View>
  );
};

export default BottomTabs;
