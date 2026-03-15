import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function WatchButton({ movieId }: { movieId: number }) {
  const router = useRouter();

  const handlePressMovie = () => {
    router.push({
      pathname: "/(main)/PlayScreen",
      params: { movieId: movieId.toString(), isTrailer: "false" },
    });
  };

  const handlePressTrailer = () => {
    router.push({
      pathname: "/(main)/PlayScreen",
      params: { movieId: movieId.toString(), isTrailer: "true" },
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.halfButton, styles.leftButton]}
        onPress={handlePressTrailer}
      >
        <Text style={styles.text}>Trailer</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.halfButton, styles.rightButton]}
        onPress={handlePressMovie}
      >
        <Text style={styles.text}>Xem phim</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignSelf: "center",
    marginTop: 24,
  },
  halfButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  leftButton: {
    backgroundColor: "#444",
    borderTopLeftRadius: 25,
    borderBottomLeftRadius: 25,
    marginLeft: 60,
  },
  rightButton: {
    backgroundColor: "#FF8C00",
    borderTopRightRadius: 25,
    borderBottomRightRadius: 25,
    marginRight: 60,
  },
  text: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
