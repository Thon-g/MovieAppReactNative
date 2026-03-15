import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MovieItem } from "../models/MovieItem";

interface Props {
  movie: MovieItem;
  isFavorite: boolean;
  onToggleFavorite: (movieId: number) => void;
}

export default function MovieItemComponent({ movie, isFavorite, onToggleFavorite }: Props) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Poster */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push({
          pathname: "/(main)/DetailScreen",
          params: { movieId: movie.id.toString() },
        })}
      >
        <Image
          source={{ uri: movie.poster }}
          style={styles.poster}
          contentFit="cover"
          transition={200}
        />
      </TouchableOpacity>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.originName} numberOfLines={2}>
          {movie.originName}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {movie.title}
        </Text>

        <View style={styles.row}>
          <Text style={styles.subText}>🎬 {movie.type}</Text>
          <Text style={styles.subText}>🌍 {movie.countryName}</Text>
        </View>

        {movie.categoryNames.length > 0 && (
          <View style={styles.row}>
            {movie.categoryNames.map((c, idx) => (
              <Text key={idx} style={styles.subText}>
                #{c}
              </Text>
            ))}
          </View>
        )}
      </View>

      {/* Icon yêu thích */}
      <TouchableOpacity
        style={styles.bookmarkButton}
        onPress={() => onToggleFavorite(movie.id)}
      >
        <Ionicons
          name={isFavorite ? "bookmark" : "bookmark-outline"}
          size={24}
          color={isFavorite ? "#FF6600" : "white"}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 12,
  },
  poster: {
    width: 120,
    height: 170,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    justifyContent: "center",
  },
  originName: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  title: {
    color: "#DDDDDD",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  subText: {
    color: "#ccc",
    fontSize: 12,
    marginRight: 8,
    marginTop: 2,
  },
  bookmarkButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
});
