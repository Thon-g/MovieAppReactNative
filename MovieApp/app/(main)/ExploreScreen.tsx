import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { categoryApi } from "../../api/categoryApi";
import { countryApi } from "../../api/countryApi";
import { movieApi } from "../../api/movieApi";
import FilterBar from "../../components/FilterBar";
import MovieCardComponent from "../../components/MovieCardItem";
import SearchBar from "../../components/SearchBar";
import { MovieCard } from "../../models/MovieCard";

const { width } = Dimensions.get("window");

export default function ExploreScreen() {
  interface Filters {
    type?: string;
    categoryId?: number;
    countryId?: number;
    year?: number;
  }

  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const [movies, setMovies] = useState<MovieCard[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFilters] = useState<Filters>({});
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [countries, setCountries] = useState<{ id: number; name: string }[]>([]);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  // Fetch movies with filters & cursor
  const fetchMovies = useCallback(
    async (cursorParam?: number | null, reset: boolean = false) => {
      if (loading || (!reset && !hasMore)) return;
      setLoading(true);

      try {
        const payload = {
          ...filters,
          categoryId: filters.categoryId ? Number(filters.categoryId) : undefined,
          countryId: filters.countryId ? Number(filters.countryId) : undefined,
          year: filters.year ? Number(filters.year) : undefined,
          cursor: cursorParam || null,
          limit: 12,
        };

        const res = await movieApi.filterMovies(payload);

        if (reset) {
          setMovies(res);
        } else {
          setMovies((prev) => {
            const existingIds = new Set(prev.map(m => m.id));
            const newMovies = res.filter(m => !existingIds.has(m.id));
            return [...prev, ...newMovies];
          });
        }

        if (res.length < 12) {
          setHasMore(false);
        } else {
          setHasMore(true);
          setCursor(res[res.length - 1]?.id || null);
        }
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    },
    [filters, hasMore, loading]
  );

  // When navigate with categoryId param (e.g., from CategoryList)
  useEffect(() => {
    if (categoryId) {
      setFilters((prev) => ({ ...prev, categoryId: Number(categoryId) }));
    }
  }, [categoryId]);

  // Re-fetch movies when filters change
  useEffect(() => {
    setMovies([]);
    setCursor(null);
    setHasMore(true);
    fetchMovies(null, true);
  }, [filters]);

  // Fetch init data (categories, countries)
  useEffect(() => {
    const fetchInit = async () => {
      const [cats, cnts] = await Promise.all([categoryApi.getAll(), countryApi.getAll()]);
      setCategories(cats);
      setCountries(cnts);
    };
    fetchInit();
  }, []);

  const normalizeFilters = (filters: any): Filters => ({
    type: filters.type || undefined,
    categoryId: filters.categoryId ? Number(filters.categoryId) : undefined,
    countryId: filters.countryId ? Number(filters.countryId) : undefined,
    year: filters.year ? Number(filters.year) : undefined,
  });

  return (
    <SafeAreaView style={styles.container}>
      <SearchBar value="" onChangeText={() => {}} translateY={new Animated.Value(0)} />

      <View style={{ marginTop: 90 }}>
        <Text style={styles.header}>Khám phá thể loại</Text>

        {/* --- FILTER BAR --- */}
        <FilterBar
          categories={categories}
          countries={countries}
          value={filters}
          onChange={(newFilters) => {
            const normalized = normalizeFilters(newFilters);
            setFilters(normalized);
          }}
        />

        {/* --- MOVIE LIST --- */}
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          removeClippedSubviews={true}
          windowSize={5}
          maxToRenderPerBatch={10}
          initialNumToRender={10}
          
          renderItem={({ item }) => (
            <View style={{ flex: 1, alignItems: "center" }}>
              <MovieCardComponent
                id={item.id}
                title={item.title}
                poster={item.poster}
                thumbnail={item.thumbnail}
              />
            </View>
          )}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 18 }}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          onEndReached={() => {
            if (!loading && hasMore) {
              setScrollEnabled(false);
              fetchMovies(cursor).finally(() => setScrollEnabled(true));
            }
          }}
          onEndReachedThreshold={0.6}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator size="large" color="#FFD700" style={{ marginVertical: 20 }} />
            ) : <View style={{ height: 40 }} />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  header: {
    color: "#FFD700",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 16,
    marginBottom: 12,
  },
});
