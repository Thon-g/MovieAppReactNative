import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Animated, FlatList, StyleSheet, Text, View } from "react-native";
import { movieApi } from "../../api/movieApi";
import { userApi } from "../../api/userApi";
import MovieItem from "../../components/MovieItem";
import { MovieItem as MovieItemType } from "../../models/MovieItem";

export default function MyListScreen() {
  const [favorites, setFavorites] = useState<MovieItemType[]>([]);
  const [loading, setLoading] = useState(false);
  const translateY = new Animated.Value(0);

  useEffect(() => {
    const fetchFavorites = async () => {
      setLoading(true);
      try {
        const userIdStr = await AsyncStorage.getItem("userId");
        if (!userIdStr) return;
        const userId = parseInt(userIdStr);
        
        const ids = await movieApi.getMovieFavorites(userId);
        const favMovies = await movieApi.GetMovieItemsByIds(ids);
        setFavorites(favMovies);
      } catch (error) {
        console.error("Failed to load favorite movies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  const handleRemoveFavorite = async (movieId: number) => {
    try {
      const userIdStr = await AsyncStorage.getItem("userId");
      if (!userIdStr) return;
      const userId = parseInt(userIdStr);
      await userApi.RemoveMovieFromFavorites(userId, movieId);
      setFavorites((prev) => prev.filter((movie) => movie.id !== movieId));
    } catch (error) {
      console.error("Lỗi xóa favorite:", error);
    }
  };

    return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={{ transform: [{ translateY }] }}>
        <Text style={styles.title}>Phim yêu thích của bạn</Text>
      </Animated.View>

      {/* Movie list */}
      {loading ? (
        <ActivityIndicator size="large" color="#fff" style={{ marginTop: 150 }} />
      ) : favorites.length === 0 ? (
        <Text style={styles.emptyText}>Bạn chưa có phim yêu thích nào.</Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MovieItem 
              movie={item} 
              isFavorite={true}
              onToggleFavorite={handleRemoveFavorite}
            />
          )}
          contentContainerStyle={{ paddingTop: 20, paddingHorizontal: 12, paddingBottom: 50 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  title: {
    color: "white",
    fontSize: 22,
    fontWeight: "700",
    paddingHorizontal: 12,
    paddingTop: 40,
    marginBottom: 10,
  },
  emptyText: {
    color: "#aaa",
    fontSize: 16,
    textAlign: "center",
    marginTop: 150,
  },
});
