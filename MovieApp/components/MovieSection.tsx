import React from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { MovieCard } from "../models/MovieCard";
import MovieCardComponent from "./MovieCardItem";

interface MovieSectionProps {
  title: string;
  movies: MovieCard[];
  loading: boolean;
}

export default function MovieSection({ title, movies, loading }: MovieSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#FFD700" style={styles.loading} />
      ) : (
        <FlatList
          horizontal
          data={movies}
          renderItem={({ item }) => <MovieCardComponent {...item} />}
          keyExtractor={(item, index) => item.id?.toString() ?? index.toString()}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24 },
  title: {
    color: "#FFD700",
    fontSize: 18,
    fontWeight: "bold",
    marginStart: 16,
    marginBottom: 12,
  },
  loading: { marginTop: 10, alignSelf: "center" },
});
