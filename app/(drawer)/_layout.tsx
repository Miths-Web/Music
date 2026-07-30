import React from "react";
import { Drawer } from "expo-router/drawer";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import MiniPlayer from "@/src/components/MiniPlayer";
import { spacing, type } from "@/src/theme/tokens";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/src/theme/ThemeProvider";

function CustomDrawerContent(props: any) {
  const { theme, isDark } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {isDark && <LinearGradient colors={["rgba(50, 0, 150, 0.2)", theme.background]} style={StyleSheet.absoluteFill} />}
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 60 }}>
        <View style={[styles.drawerHeader, { borderBottomColor: theme.border }]}>
          <View style={[styles.avatar, { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }]}>
            <Ionicons name="person" size={32} color={theme.textPrimary} />
          </View>
          <Text style={[styles.drawerTitle, { color: theme.textPrimary }]}>Music Hub</Text>
        </View>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
    </View>
  );
}

export default function DrawerLayout() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Drawer
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerShown: true,
          headerTransparent: true,
          headerTintColor: theme.textPrimary,
          headerTitleStyle: { fontWeight: "bold" },
          drawerActiveTintColor: isDark ? "#fff" : "#000",
          drawerInactiveTintColor: theme.textSecondary,
          drawerActiveBackgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0,0,0,0.05)",
          drawerStyle: {
            backgroundColor: theme.background,
            width: 280,
          },
          drawerLabelStyle: {
            fontSize: type.base,
            fontWeight: "600",
            marginLeft: -10,
          },
        }}
      >
        <Drawer.Screen
          name="index"
          options={{
            title: "Home",
            drawerIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="search"
          options={{
            title: "Search",
            drawerIcon: ({ color, size }) => <Ionicons name="search-outline" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="library"
          options={{
            title: "Your Library",
            drawerIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="downloads"
          options={{
            title: "Downloads",
            drawerIcon: ({ color, size }) => <Ionicons name="download-outline" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="profile"
          options={{
            title: "Profile & Settings",
            drawerIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
          }}
        />
        {/* Hidden Artist screen from Drawer menu */}
        <Drawer.Screen
          name="artist/[id]"
          options={{
            drawerItemStyle: { display: "none" }
          }}
        />
      </Drawer>
      {/* Mini Player always visible at the bottom of the Drawer navigation */}
      <MiniPlayer tabBarHeight={insets.bottom + spacing.sm} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  drawerHeader: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, borderBottomWidth: 1, marginBottom: spacing.md },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
  drawerTitle: { fontSize: type.xl, fontWeight: "bold" },
});
