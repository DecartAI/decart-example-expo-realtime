import { useEffect } from "react";
import { StatusBar } from "react-native";
import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Keep the splash screen visible while we check for permissions
SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

export default function Root() {
  useEffect(() => {
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 350);
  }, []);

  return (
    <GestureHandlerRootView>
      <ThemeProvider value={DarkTheme}>
        <StatusBar barStyle="light-content" />
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
