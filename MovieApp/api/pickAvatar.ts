import * as ImagePicker from "expo-image-picker";

export const pickAvatar = async (): Promise<string | null> => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled) return null;

  // result.assets[0] chứa ảnh đã chọn
  const asset = result.assets[0];
  return asset.uri; // trả về uri của ảnh
};
