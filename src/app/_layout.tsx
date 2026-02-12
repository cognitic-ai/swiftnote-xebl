import { ThemeProvider } from "@/components/theme-provider";
import * as AC from "@bacons/apple-colors";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import Stack from "expo-router/stack";

const AppleStackPreset: NativeStackNavigationOptions =
  process.env.EXPO_OS !== "ios"
    ? {}
    : isLiquidGlassAvailable()
      ? {
          headerTransparent: true,
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
          headerLargeStyle: { backgroundColor: "transparent" },
          headerTitleStyle: { color: AC.label as any },
          headerBlurEffect: "none",
          headerBackButtonDisplayMode: "minimal",
        }
      : {
          headerTransparent: true,
          headerShadowVisible: true,
          headerLargeTitleShadowVisible: false,
          headerLargeStyle: { backgroundColor: "transparent" },
          headerBlurEffect: "systemChromeMaterial",
          headerBackButtonDisplayMode: "default",
        };

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={AppleStackPreset}>
        <Stack.Screen
          name="index"
          options={{
            title: "Notes",
            headerLargeTitle: true,
          }}
        />
        <Stack.Screen
          name="note/[id]"
          options={{
            title: "",
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
