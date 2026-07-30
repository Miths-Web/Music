import React from "react";
import { Tabs } from "expo-router";
import { View, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import MiniPlayer from "@/src/components/MiniPlayer";
import { spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";
import { usePlayerStore } from "@/src/store/playerStore";

function TabBarBackground() {
  const { isDark, theme } = useTheme();
  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={95}
        tint={isDark ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
    );
  }
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: isDark ? "rgba(15,15,20,0.97)" : "rgba(255,255,255,0.97)" },
      ]}
    />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const isPlaying = usePlayerStore((s) => !!s.currentSong);

  // MiniPlayer height when visible
  const miniPlayerH = isPlaying ? 76 : 0;
  const tabBarH = 56 + insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)",
          tabBarStyle: {
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: tabBarH,
            borderTopWidth: 0,
            elevation: 0,
            backgroundColor: "transparent",
          },
          tabBarBackground: () => <TabBarBackground />,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "600",
            marginBottom: Platform.OS === "ios" ? 0 : 6,
          },
          tabBarItemStyle: {
            paddingTop: 8,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: "Search",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "search" : "search-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: "Library",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "heart" : "heart-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="downloads"
          options={{
            title: "Downloads",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "download" : "download-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
            ),
          }}
        />
      </Tabs>

      {/* MiniPlayer floats above the tab bar */}
      <MiniPlayer tabBarHeight={tabBarH} />
    </View>
  );
}
