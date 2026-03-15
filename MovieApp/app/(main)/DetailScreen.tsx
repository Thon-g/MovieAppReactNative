import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import CategoryList from "../../components/CategoryList";
import CustomPoster from "../../components/CustomPoster";
import WatchButton from "../../components/WatchButton";

import { actorApi } from "../../api/actorApi";
import { categoryApi } from "../../api/categoryApi";
import { countryApi } from "../../api/countryApi";
import { episodeApi } from "../../api/episodeApi";
import { movieApi } from "../../api/movieApi";
import { userApi } from "../../api/userApi";

import ActorList from "../../components/ActorMovieList";
import MovieSection from "../../components/MovieSection";
import { Actor } from "../../models/Actor";
import { Category } from "../../models/Category";
import { Country } from "../../models/Country";
import { MovieCard } from "../../models/MovieCard";
import { MovieDetail } from "../../models/MovieDetail";

export default function DetailScreen() {
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const movieIdNum = Number(movieId);

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [relatedMovies, setRelatedMovies] = useState<MovieCard[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [episodeCount, setEpisodeCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  
  // State cho favorite
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkingFavorite, setCheckingFavorite] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [movieDetail, actorList, categoryList, countryList, episodeTotal, movieRelated] =
          await Promise.all([
            movieApi.getById(movieIdNum),
            actorApi.getByMovieId(movieIdNum),
            categoryApi.getByMovieId(movieIdNum),
            countryApi.getByMovieId(movieIdNum),
            episodeApi.getEpisodeCount(movieIdNum),
            movieApi.getByCategory(movieIdNum, 0, 20),
          ]);

        setMovie(movieDetail);
        setActors(actorList);
        setCategories(categoryList);
        setCountries(countryList);
        setEpisodeCount(episodeTotal);
        setRelatedMovies(movieRelated);
      } catch (error) {
        console.error("Lỗi tải dữ liệu chi tiết phim:", error);
      } finally {
        setLoading(false);
      }
    };

    if (movieIdNum) loadData();
  }, [movieIdNum]);

  // Kiểm tra phim có trong danh sách yêu thích không
  useEffect(() => {
    const checkFavorite = async () => {
      try {
        const userIdStr = await AsyncStorage.getItem("userId");
        if (!userIdStr) {
          setCheckingFavorite(false);
          return;
        }
        const userId = parseInt(userIdStr);

        const result = await userApi.IsFavorite(userId, movieIdNum);
        setIsFavorite(result.isFavorite);
      } catch (error) {
        console.error("Lỗi kiểm tra favorite:", error);
      } finally {
        setCheckingFavorite(false);
      }
    };

    if (movieIdNum) checkFavorite();
  }, [movieIdNum]);

  // Toggle favorite
  const handleToggleFavorite = async () => {
    try {
      const userIdStr = await AsyncStorage.getItem("userId");
      if (!userIdStr) {
        Alert.alert("Thông báo", "Vui lòng đăng nhập trước khi thêm yêu thích!");
        return;
      }
      const userId = parseInt(userIdStr);

      if (isFavorite) {
        // Xóa khỏi favorite
        await userApi.RemoveMovieFromFavorites(userId, movieIdNum);
        setIsFavorite(false);
        Alert.alert("Thông báo", "Đã xóa khỏi danh sách yêu thích 💔");
      } else {
        // Thêm vào favorite
        await userApi.AddMovieToFavorites(userId, movieIdNum);
        setIsFavorite(true);
        Alert.alert("Thành công", "Đã thêm vào danh sách yêu thích ❤️");
      }
    } catch (error) {
      console.error("Toggle favorite failed:", error);
      Alert.alert("Lỗi", "Không thể thay đổi trạng thái yêu thích.");
    }
  };

  if (loading || !movie) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFA500" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Thumbnail Background */}
      <ImageBackground
        source={{ uri: movie.thumbnail ?? movie.poster }}
        style={styles.thumbnail}
        resizeMode="cover"
      >
        {/* Gradient mờ dần ở trên */}
        <LinearGradient
          colors={["rgba(18,18,18,0.9)", "transparent"]}
          style={styles.gradientTop}
        />

        {/* Gradient mờ dần ở dưới */}
        <LinearGradient
          colors={["transparent", "rgba(18,18,18,0.95)"]}
          style={styles.gradientBottom}
        />

        {/* ✅ Icon Favorite ở góc trên phải */}
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
          disabled={checkingFavorite}
        >
          {checkingFavorite ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons
              name={isFavorite ? "bookmark" : "bookmark-outline"}
              size={28}
              color={isFavorite ? "#FF6600" : "#FFF"}
            />
          )}
        </TouchableOpacity>
      </ImageBackground>

      {/* Poster + Info */}
      <View style={styles.posterContainer}>
        <CustomPoster
          movie={movie}
          totalEpisodes={episodeCount}
          country={countries.length > 0 ? countries[0].name : "N/A"}
        />
      </View>

      {/* Danh sách thể loại */}
      <CategoryList title="Thể loại" categories={categories} />

      {/* Diễn viên */}
      <Text style={styles.sectionTitle}>Diễn viên</Text>
      <ActorList actors={actors} />

      {/* Nút xem phim */}
      <View style={styles.watchButtonContainer}>
        <WatchButton movieId={movie.id} />
      </View>

      {/* Tóm tắt */}
      <Text style={styles.sectionTitle}>Tóm tắt</Text>
      <Text style={styles.description}>{movie.description}</Text>

      {/* Phim cùng thể loại */}
      {relatedMovies && relatedMovies.length > 0 ? (
        <MovieSection title="Phim cùng thể loại" movies={relatedMovies} loading={false} />
      ) : (
        <Text style={[styles.noData, { marginHorizontal: 16 }]}>Không tìm thấy phim cùng thể loại</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0b132b",
  },
  thumbnail: {
    width: "100%",
    height: 400,
  },
  overlayTop: {
    position: "absolute",
    top: 0,
    height: 100,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  overlayBottom: {
    position: "absolute",
    bottom: 0,
    height: 200,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  posterContainer: {
    marginTop: -60,
    marginHorizontal: 16,
  },
  sectionTitle: {
    color: "#FFD700",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 24,
    marginStart: 16,
    marginBottom: 12,
  },
  actorList: {
    marginHorizontal: 12,
  },
  actorName: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 4,
  },
  noData: {
    color: "#999",
    fontSize: 14,
  },
  watchButtonContainer: {
    alignItems: "center",
    marginVertical: 16,
  },
  description: {
    color: "#FFFFFF",
    fontSize: 14,
    marginHorizontal: 16,
    marginTop: 8,
    lineHeight: 20,
  },
  gradientTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  gradientBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  // ✅ Style cho nút favorite
  favoriteButton: {
    position: "absolute",
    top: 50,
    right: 16,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 20,
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
    width: 44,
    height: 44,
  },
});