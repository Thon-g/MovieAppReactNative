import { useRouter } from "expo-router";
import React from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Category {
  id: number;
  name: string;
  slug?: string;
}

interface CategoryListProps {
  categories: Category[];
  title?: string; // tuỳ chọn: nếu có thì hiển thị
  onPressItem?: (item: Category) => void;
}

export default function CategoryList({ categories, title, onPressItem }: CategoryListProps) {
  const router = useRouter();

  const handlePressCategory = (category: Category) => {
    console.log("Clicked categoryId:", category.id);
    router.push({
      pathname: "/(main)/ExploreScreen",
      params: { categoryId: category.id.toString() },
    });
    onPressItem?.(category); // gọi callback nếu có
  };

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}

      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item.id.toString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.genreItem}
            onPress={() => handlePressCategory(item)}
          >
            <Text style={styles.genreText}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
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
  genreItem: {
    backgroundColor: "#333",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
  },
  genreText: {
    color: "white",
    fontSize: 14,
  },
});
