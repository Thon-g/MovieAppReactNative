import { movieApi } from "@/api/movieApi";
import { useLocalSearchParams } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { episodeApi } from "../../api/episodeApi";
import EpisodeList from "../../components/EpisodeList";
import MovieSection from "../../components/MovieSection";
import TrailerPlayer from "../../components/TrailerPlayer";
import { Episode } from "../../models/Episode";
import { MovieCard } from "../../models/MovieCard";

export default function PlayScreen() {
  const {movieId, isTrailer } = useLocalSearchParams<{ movieId: string; isTrailer?: string }>();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [loading, setLoading] = useState(true);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [movieInfo, setMovieInfo] = useState<{ title: string; originName: string; description: string } | null>(null);
  const [relatedMovies, setRelatedMovies] = useState<MovieCard[]>([]);

  // --- Lấy thông tin phim ---
  useEffect(() => {
    if (!movieId) return;
    (async () => {
      try {
        const info = await movieApi.getById(Number(movieId));
        setMovieInfo({ title: info.title, originName: info.originName, description: info.description });
      } catch (error) {
        console.error(error);
      }
    })();
  }, [movieId]);

  // --- Lấy phim liên quan ---
  useEffect(() => {
    if (!movieId) return;
    (async () => {
      try {
        const movieRelated = await movieApi.getByCategory(Number(movieId));
        setRelatedMovies(movieRelated);
      } catch (error) {
        console.error(error);
      }
    })();
  }, [movieId]);

  // --- Lấy trailer nếu cần ---
  useEffect(() => {
    if (isTrailer === "true" && movieId) {
      (async () => {
        try {
          const trailerUrl = await movieApi.GetTrailerByMovieId(Number(movieId));
          setTrailerUrl(trailerUrl);
        } catch (error) {
          console.error(error);
        }
      })();
    }
  }, [isTrailer, movieId]);

  // --- Lấy danh sách tập phim ---
  useEffect(() => {
    if (!movieId || isTrailer === "true") return;
    (async () => {
      setLoading(true);
      const data = await episodeApi.getByMovieId(Number(movieId));
      setEpisodes(data);
      if (data.length > 0) setSelectedEpisode(data[0]);
      setLoading(false);
    })();
  }, [movieId, isTrailer]);

  const player = useVideoPlayer(
    selectedEpisode?.videoUrl || null,
    (p) => {
      if (selectedEpisode?.videoUrl) {
        p.play();
      }
    }
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF8C00" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Video Player hoặc Trailer */}
      {isTrailer === "true" ? (
        trailerUrl ? (
          <View style={styles.video}>
            <TrailerPlayer trailerUrl={trailerUrl} />
          </View>
        ) : (
          <View style={[styles.video, styles.center]}>
            <Text style={{ color: "#999" }}>Đang tải trailer...</Text>
          </View>
        )
      ) : selectedEpisode ? (
        <VideoView
          style={styles.video}
          player={player}
        />
      ) : (
        <View style={[styles.video, styles.center]}>
          <Text style={{ color: "#999" }}>Chưa có tập phim nào.</Text>
        </View>
      )}

      {/* --- Tên phim dưới video --- */}
      {movieInfo && (
        <View style={styles.movieInfoContainer}>
          <Text style={styles.originalTitle}>{movieInfo.originName}</Text>
          <Text style={styles.title}>{movieInfo.title}</Text>
        </View>
      )}

      {/* Danh sách tập phim */}
      {isTrailer !== "true" && (
        <>
          <Text style={styles.sectionTitle}>Danh sách tập phim</Text>
          <EpisodeList
            episodes={episodes}
            selectedEpisodeId={selectedEpisode?.id}
            onSelect={(ep) => {
              setSelectedEpisode(ep);
              player.replace(ep.videoUrl);
              player.play();
            }}
          />
        </>
      )}

      <Text style={styles.sectionTitle}>Tóm tắt</Text>
      <Text style={styles.description}>{movieInfo?.description}</Text>

      {relatedMovies && relatedMovies.length > 0 ? (
        <MovieSection title="Phim cùng thể loại" movies={relatedMovies} loading={false} />
      ) : (
        <Text style={[styles.noData, { marginHorizontal: 16 }]}>Không tìm thấy phim cùng thể loại</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  video: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "black" },
  movieInfoContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: "#333",
  },
  originalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    color: "#ccc",
  },
  sectionTitle: {
    color: "#FFD700",
    fontSize: 18,
    fontWeight: "bold",
    marginHorizontal: 16,
    marginTop: 12,
  },
  description: {
    color: "#FFFFFF",
    fontSize: 14,
    marginHorizontal: 16,
    marginTop: 8,
    lineHeight: 20,
  },
  noData: {
    color: "#999",
    fontSize: 14,
  },
});
