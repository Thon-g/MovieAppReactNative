import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MovieCard } from "../models/MovieCard";

const { width } = Dimensions.get("window");

export default function MovieCardComponent({ id, title, poster, thumbnail  }: MovieCard) {
  const router = useRouter();

  const handlePressMovie = (movieId: number) => {
    console.log("Clicked movieId:", movieId);
    router.push({
      pathname: "/(main)/DetailScreen",
      params: { movieId: movieId.toString() },
    });
  };
  const displayImage = poster && poster.trim() !== "" ? poster : thumbnail;

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => handlePressMovie(id)}>
        <Image
          source={{ uri: displayImage }}
          style={styles.poster}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      </TouchableOpacity>
      <Text numberOfLines={2} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginRight: 16, alignItems: "center" },
  poster: {
    width: width * 0.35,
    height: width * 0.52,
    borderRadius: 10,
  },
  title: {
    color: "white",
    fontSize: 14,
    marginTop: 6,
    width: width * 0.35,
    textAlign: "center",
  },
});
