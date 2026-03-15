import React from "react";
import { Text, TextProps } from "react-native";
import { Fonts } from "../utils/GlobalFonts";

type AppTextProps = TextProps & { weight?: "regular" | "medium" | "semiBold" | "bold" | "black" | "italic" | "boldItalic" };

export const AppText: React.FC<AppTextProps> = ({ weight = "regular", style, children, ...props }) => {
  const fontFamily = Fonts[weight];
  return (
    <Text style={[{ fontFamily }, style]} {...props}>
      {children}
    </Text>
  );
};
