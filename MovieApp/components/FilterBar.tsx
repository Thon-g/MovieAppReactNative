import React, { useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import RNPickerSelect from "react-native-picker-select";

const { width } = Dimensions.get("window");

const TYPES = [
  { label: "Phim lẻ", value: "single" },
  { label: "Phim bộ", value: "series" },
  { label: "Hoạt hình", value: "hoathinh" },
  { label: "TV Shows", value: "tvshows" },
];

interface FilterBarProps {
  categories: { id: number; name: string }[];
  countries: { id: number; name: string }[];
  onChange: (filters: { categoryId?: number; countryId?: number; year?: number; type?: string }) => void;
  value: { categoryId?: number; countryId?: number; year?: number; type?: string };
}

export default function FilterBar({ categories, countries, onChange, value }: FilterBarProps) {
  const [filters, setFilters] = useState(value);

  // ✅ Khi prop `value` thay đổi (ví dụ khi bấm vào thể loại ở HomeScreen)
  // thì cập nhật lại state nội bộ
  useEffect(() => {
    setFilters(value);
  }, [value]);

  const years = Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i);

  const handleChange = (key: keyof typeof filters, newValue: any) => {
    const updated = { ...filters, [key]: newValue || undefined };
    setFilters(updated);
    onChange(updated);
  };

  const pickerStyle = {
    inputIOS: {
      color: "#FFF",
      height: 40,
      borderRadius: 8,
      paddingHorizontal: 6,
      fontSize: 12,
      textAlign: "center" as "center",
      backgroundColor: "#333",
    },
    inputAndroid: {
      color: "#FFF",
      fontSize: 12,
      textAlign: "center" as "center",
      paddingHorizontal: 6,
      height: 40,
    },
    iconContainer: {
      top: 6,
      right: 6,
    },
    placeholder: {
      color: "#FFF",
    },
  };

  const renderPicker = (label: string, value: any, items: { label: string; value: any }[], key: keyof typeof filters) => (
    <View style={styles.pickerBox} key={key}>
      <Text style={styles.label}>{label}</Text>
      <RNPickerSelect
        onValueChange={(val) => handleChange(key, val)}
        value={value || null}
        items={items}
        style={pickerStyle}
        useNativeAndroidPickerStyle={false}
        placeholder={{ label: "Tất cả", value: null }}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {renderPicker("Loại phim", filters.type, TYPES, "type")}
      {renderPicker(
        "Thể loại",
        filters.categoryId,
        categories.map((c) => ({ label: c.name, value: c.id })),
        "categoryId"
      )}
      {renderPicker(
        "Quốc gia",
        filters.countryId,
        countries.map((c) => ({ label: c.name, value: c.id })),
        "countryId"
      )}
      {renderPicker(
        "Năm",
        filters.year,
        years.map((y) => ({ label: y.toString(), value: y })),
        "year"
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    backgroundColor: "#1E1E1E",
    padding: 8,
    borderBottomColor: "#333",
    borderBottomWidth: 1,
  },
  pickerBox: {
    width: "24%", // chia 4 cột ngang
  },
  label: {
    color: "#FFD700",
    fontSize: 12,
    textAlign: "center",
  },
});
