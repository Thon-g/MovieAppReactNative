import React, { useEffect, useRef, useState } from "react";
import { Animated, BackHandler, Platform, StatusBar, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { categoryApi } from "../../api/categoryApi";
import { movieApi } from "../../api/movieApi";
import BannerSlider from "../../components/BannerSlider";
import CategoryList from "../../components/CategoryList";
import MovieSection from "../../components/MovieSection";
import SearchBar from "../../components/SearchBar";
import { Category } from "../../models/Category";
import { MovieCard } from "../../models/MovieCard";


export default function HomeScreen() {
  type MovieCollection = {
    new: MovieCard[];
    single: MovieCard[];
    series: MovieCard[];
    cartoon: MovieCard[];
    tvshows: MovieCard[];
  };

  const [movies, setMovies] = useState<MovieCollection>({
    new: [],
    single: [],
    series: [],
    cartoon: [],
    tvshows: [],
  });

  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const searchAnim = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newMovies, singleMovies, seriesMovies, cartoonMovies, tvshowsMovies] = await Promise.all([
          movieApi.getLazy(0, 10),
          movieApi.getByType("single", 0, 10),
          movieApi.getByType("series", 0, 10),
          movieApi.getByType("hoathinh", 0, 10),
          movieApi.getByType("tvshows", 0, 10),
        ]);

        setMovies({
          new: newMovies,
          single: singleMovies,
          series: seriesMovies,
          cartoon: cartoonMovies,
          tvshows: tvshowsMovies,
        });

        const categoryList = await categoryApi.getAll();
        setCategories(categoryList); 
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const backAction = () => {
      return false;
    };

    const subscription = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => subscription.remove();
  }, []);

  
const handleScroll = (event: any) => {
  const currentY = event.nativeEvent.contentOffset.y;
  const diff = currentY - lastScrollY.current;

  if (diff > 10 && currentY > 0) {
    // Ẩn search bar khi cuộn lên
    Animated.timing(searchAnim, {
      toValue: -120,
      duration: 200,
      useNativeDriver: true,
    }).start();
  } else if (diff < -10) {
    // Hiện lại khi cuộn xuống
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }

  lastScrollY.current = currentY;
};


  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <SearchBar value={search} onChangeText={setSearch} translateY={searchAnim} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        contentContainerStyle={{ paddingTop: 80, paddingBottom: 100 }}
      >
        {/* Banner */}
        <BannerSlider />

        <CategoryList title="Thể loại" categories={categories} />

        <MovieSection title="Phim mới cập nhật" movies={movies.new} loading={loading} />
        <MovieSection title="Phim lẻ" movies={movies.single} loading={loading} />
        <MovieSection title="Phim bộ" movies={movies.series} loading={loading} />
        <MovieSection title="Phim hoạt hình" movies={movies.cartoon} loading={loading} />
        <MovieSection title="Phim truyền hình" movies={movies.tvshows} loading={loading} />
      </Animated.ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#121212",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
});
