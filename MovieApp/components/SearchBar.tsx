import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Animated, Platform, StatusBar, StyleSheet, TextInput } from "react-native";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  translateY: Animated.Value;
};

export default function SearchBar({ value, onChangeText, translateY }: Props) {
  const router = useRouter();
  const [localValue, setLocalValue] = useState(value);

  const handleSubmit = () => {
  if (localValue.trim().length === 0) return;
  router.push({
    pathname: '/(main)/SearchScreen',
    params: { keyword: localValue.trim() },
  });
};

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY }] },
      ]}
    >
      <TextInput
        style={styles.input}
        placeholder="Tìm kiếm..."
        placeholderTextColor="#ccc"
        value={localValue}
        onChangeText={(text) => {
          setLocalValue(text);
          onChangeText(text); // update bên ngoài nếu cần
        }}
        onSubmitEditing={handleSubmit} // Enter key
        returnKeyType="search"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0, // đặt sát mép màn hình
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 30 : 44,
    backgroundColor: "#121212",
    paddingBottom: 8,
  },
  input: {
    height: 45,
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: "#1E1E1E",
    color: "white",
  },
});
