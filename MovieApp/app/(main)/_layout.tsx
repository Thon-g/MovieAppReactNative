import { Stack } from "expo-router";
import BottomBar from "../../components/BottomBar";

export default function MainLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeScreen" />
        <Stack.Screen name="ExploreScreen" />
        <Stack.Screen name="MyListScreen" />
        <Stack.Screen name="AccountScreen" />
        <Stack.Screen name="DetailScreen" />
        <Stack.Screen name="PlayScreen" />
        <Stack.Screen name="SearchScreen" />
      </Stack>
      <BottomBar />
    </>
  );
}
