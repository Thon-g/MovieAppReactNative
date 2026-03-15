import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { movieApi } from "../api/movieApi";
import { MovieCard } from "../models/MovieCard";

const { width } = Dimensions.get("window");
const BANNER_HEIGHT = width * 0.5;

export default function BannerSlider() {
    const router = useRouter();
  
    const handlePressMovie = (movieId: number) => {
      console.log("Clicked movieId:", movieId);
      router.push({
      pathname: "/(main)/DetailScreen",
      params: { movieId: movieId.toString() },
      });
    };

  const [banners, setBanners] = useState<MovieCard[]>([]);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const data = await movieApi.getLazy(0, 5);
        setBanners(data);
      } catch (err) {
        console.error("Lỗi khi tải banner:", err);
      }
    };
    fetchBanner();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
        {banners.map((movie, index) => (
        <TouchableOpacity
          key={index}
          style={styles.bannerWrapper}
          onPress={() => handlePressMovie(movie.id)}
          activeOpacity={0.9}
        >
          <Image
            source={{ uri: movie.thumbnail || movie.poster }}
            style={styles.bannerImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={300}
          />
          <View style={styles.overlay} pointerEvents="none" />
          <Text numberOfLines={2} style={styles.title}>
            {movie.title}
          </Text>
        </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  bannerWrapper: {
    width: width - 32,
    height: BANNER_HEIGHT,
    borderRadius: 10,
    marginHorizontal: 16,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 16,
  },
  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 10,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  title: {
    color: "#FFD700",
    fontSize: 18,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
});
