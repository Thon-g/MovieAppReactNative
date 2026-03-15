import { useFonts } from "expo-font";

export const useAppFonts = () => {
  const [fontsLoaded] = useFonts({
    BeVietnamPro_Regular: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-Regular.ttf"),
    BeVietnamPro_Medium: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-Medium.ttf"),
    BeVietnamPro_SemiBold: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-SemiBold.ttf"),
    BeVietnamPro_Bold: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-Bold.ttf"),
    BeVietnamPro_Black: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-Black.ttf"),
    BeVietnamPro_Italic: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-Italic.ttf"),
    BeVietnamPro_BoldItalic: require("../assets/fonts/Be_Vietnam_Pro/BeVietnamPro-BoldItalic.ttf"),
  });

  return fontsLoaded;
};

export const Fonts = {
  regular: "BeVietnamPro_Regular",
  medium: "BeVietnamPro_Medium",
  semiBold: "BeVietnamPro_SemiBold",
  bold: "BeVietnamPro_Bold",
  black: "BeVietnamPro_Black",
  italic: "BeVietnamPro_Italic",
  boldItalic: "BeVietnamPro_BoldItalic",
};
