import React from "react";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#fff" },
          headerTintColor: "#1a1a1a",
          headerTitleStyle: { fontWeight: "600" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="supplement/[id]"
          options={{ title: "Takviye Detayı" }}
        />
        <Stack.Screen name="profile" options={{ title: "Profil Bilgileri" }} />
        <Stack.Screen
          name="result"
          options={{ title: "Değerlendirme Sonucu" }}
        />
      </Stack>
    </QueryClientProvider>
  );
}
