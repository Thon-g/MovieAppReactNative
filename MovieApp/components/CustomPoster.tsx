import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MovieDetail } from "../models/MovieDetail";


interface Props {
  movie: MovieDetail;
  totalEpisodes?: number;     // Tổng số tập (nếu có)
  currentEpisode?: number;    // Tập hiện tại (nếu muốn hiển thị)
  country?: string;           // Quốc gia (nếu API trả về)
}

export default function CustomPoster({
  movie,
  totalEpisodes,
  currentEpisode,
  country,
}: Props) {
  return (
    <View style={styles.container}>
      {/* Poster */}
      <Image
        source={{ uri: movie.poster }}
        style={styles.poster}
        contentFit="cover"
        transition={200}
      />

      {/* Thông tin phim */}
      <View style={styles.info}>
        <Text style={styles.originName} numberOfLines={2}>
          {movie.originName}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {movie.title}
        </Text>

        {/* Thời lượng & tập */}
        <View style={styles.row}>
          <Text style={styles.subText}>
            ⏱ {movie.duration ? `${movie.duration} phút` : "—"}
          </Text>
          {totalEpisodes && (
            <Text style={styles.subText}>
              🎬 {currentEpisode ? `Tập ${currentEpisode}/${totalEpisodes}` : `${totalEpisodes} tập`}
            </Text>
          )}
        </View>

        {/* Năm phát hành & Quốc gia */}
        <View style={styles.row}>
          <Text style={styles.subText}>
            📅 {new Date(movie.releaseDate).getFullYear()}
          </Text>
          {country && (
            <Text style={styles.subText}>🌍 {country}</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 8,
    alignItems: "center",
  },
  poster: {
    width: 140,
    height: 180,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  originName: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },
  title: {
    color: "#DDDDDD",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    marginTop: 10,
  },
  subText: {
    color: "white",
    fontSize: 13,
    marginRight: 16,
  },
});
