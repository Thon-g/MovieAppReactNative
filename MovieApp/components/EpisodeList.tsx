import React, { useMemo } from "react";
import {
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Episode } from "../models/Episode";

type Props = {
  episodes: Episode[];
  selectedEpisodeId?: number | null;
  onSelect: (ep: Episode) => void;
};

type Section = {
  sub: string;
  data: Episode[];
};

export default function EpisodeList({ episodes, selectedEpisodeId, onSelect }: Props) {
  // Group episodes by `sub` preserving first-seen order of subs
  const sections: Section[] = useMemo(() => {
    const map = new Map<string, Episode[]>();
    const order: string[] = [];

    episodes.forEach((ep) => {
      const subKey = ep.sub ?? "Server 1";
      if (!map.has(subKey)) {
        map.set(subKey, []);
        order.push(subKey);
      }
      map.get(subKey)!.push(ep);
    });

    return order.map((s) => ({ sub: s, data: map.get(s)! }));
  }, [episodes]);

  // render one episode item inside horizontal FlatList
  const renderEpisodeItem = ({ item }: ListRenderItemInfo<Episode>) => {
    const isSelected = item.id === selectedEpisodeId;
    return (
      <TouchableOpacity
        style={[styles.epItem, isSelected && styles.epItemSelected]}
        onPress={() => onSelect(item)}
        activeOpacity={0.8}
      >
        <Text numberOfLines={1} style={[styles.epTitle, isSelected && styles.epTitleSelected]}>
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {sections.map((section) => (
        <View key={section.sub} style={styles.section}>
          <Text style={styles.subHeader}>{section.sub}</Text>

          <FlatList
            data={section.data}
            renderItem={renderEpisodeItem}
            keyExtractor={(item, idx) => (item.id != null ? String(item.id) : String(idx))}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 8,
  },
  section: {
    marginBottom: 16,
  },
  subHeader: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 16,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  flatListContent: {
    paddingLeft: 12,
    paddingRight: 12,
  },
  epItem: {
    backgroundColor: "#1e1e1e",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 10,
    minWidth: 110,
    alignItems: "center",
    justifyContent: "center",
  },
  epItemSelected: {
    backgroundColor: "#FF8C00",
  },
  epTitle: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
  },
  epTitleSelected: {
    color: "#081028",
    fontWeight: "700",
  },
});
