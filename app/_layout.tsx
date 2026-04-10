import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { CalculatorProvider } from "@/context/calculator-context";

export default function RootLayout() {
  return (
    <CalculatorProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#090d18",
          },
          headerTintColor: "#f5f7ff",
          headerTitleAlign: "center",
          contentStyle: {
            backgroundColor: "#090d18",
          },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Calculadora" }} />
        <Stack.Screen name="historico" options={{ title: "Historico" }} />
      </Stack>
      <StatusBar style="light" />
    </CalculatorProvider>
  );
}
