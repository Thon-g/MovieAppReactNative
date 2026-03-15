import React from "react";
import { StyleSheet, Text, View } from "react-native";

export interface SectionProps {
  title: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

export default Section;

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    color: "#aaa",
    fontSize: 14,
    marginVertical: 6,
  },
});
