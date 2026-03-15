import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

export default function ActorList({ actors }: { actors: any[] }) {
  if (!actors || actors.length === 0) {
    return <Text style={styles.noData}>Chưa có thông tin diễn viên</Text>;
  }

  return (
    <FlatList
      data={actors}
      horizontal
      keyExtractor={(item, index) => `${item.id}-${index}`}
      contentContainerStyle={{ paddingHorizontal: 16, marginTop: 8 }}
      renderItem={({ item }) => (
        <View style={styles.actorChip}>
          <Text style={styles.actorName}>{item.name}</Text>
        </View>
      )}
      showsHorizontalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  actorChip: {
    backgroundColor: "#333",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  actorName: {
    color: "white",
    fontSize: 14,
  },
  noData: {
    color: "#999",
    fontSize: 14,
    marginHorizontal: 16,
    marginTop: 8,
  },
});
