import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Animated, FlatList, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { movieApi } from "../../api/movieApi";
import { userApi } from "../../api/userApi";
import MovieItem from "../../components/MovieItem";
import SearchBar from "../../components/SearchBar";
import { MovieItem as MovieItemType } from "../../models/MovieItem";

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const keyword = params.keyword as string;

  const [movies, setMovies] = useState<MovieItemType[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const translateY = new Animated.Value(0);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const userIdStr = await AsyncStorage.getItem("userId");
        if (!userIdStr) return;
        const userId = parseInt(userIdStr);
        const ids = await movieApi.getMovieFavorites(userId);
        setFavoriteIds(ids);
      } catch (err) {
        console.error("Failed to load favorite movies:", err);
      }
    };
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (movieId: number) => {
    try {
      const userIdStr = await AsyncStorage.getItem("userId");
      if (!userIdStr) {
        Alert.alert("Thông báo", "Vui lòng đăng nhập trước khi thêm yêu thích!");
        return;
      }
      const userId = parseInt(userIdStr);
      const isFav = favoriteIds.includes(movieId);

      if (isFav) {
        await userApi.RemoveMovieFromFavorites(userId, movieId);
        setFavoriteIds(favoriteIds.filter((id) => id !== movieId));
        Alert.alert("Thông báo", "Đã xóa khỏi danh sách yêu thích 💔");
      } else {
        await userApi.AddMovieToFavorites(userId, movieId);
        setFavoriteIds([...favoriteIds, movieId]);
        Alert.alert("Thành công", "Đã thêm vào danh sách yêu thích ❤️");
      }
    } catch (error) {
      console.error("Toggle favorite failed:", error);
    }
  };

  useEffect(() => {
    if (!keyword) return;
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const movieIds = await movieApi.GetMovieByKeyword(keyword);
        const movieItems = await movieApi.GetMovieItemsByIds(movieIds);
        setMovies(movieItems);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [keyword]);

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <SearchBar value={keyword || ""} onChangeText={() => {}} translateY={translateY} />

      {/* Movie list */}
      {loading ? (
        <ActivityIndicator size="large" color="#fff" style={{ marginTop: 150 }} />
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MovieItem 
              movie={item} 
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
          ListHeaderComponent={
            <Text style={styles.title}>
              {keyword ? `Kết quả tìm kiếm cho: "${keyword}"` : "Nhập từ khóa để tìm phim"}
            </Text>
          }
          contentContainerStyle={{ paddingTop: 120, paddingHorizontal: 12, paddingBottom: 50 }}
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
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
});
