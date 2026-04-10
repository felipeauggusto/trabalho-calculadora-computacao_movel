import { Link } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCalculator } from "@/context/calculator-context";

export default function HistoricoScreen() {
  const { history, clearHistory } = useCalculator();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>HISTORICO</Text>
          <Text style={styles.title}>Calculos recentes</Text>
          <Text style={styles.description}>
            Veja as operacoes mais recentes e limpe a lista quando quiser.
          </Text>

          <View style={styles.actions}>
            <Link href="/" style={styles.linkButton}>
              Voltar por Link
            </Link>

            <Pressable
              onPress={clearHistory}
              style={({ pressed }) => [
                styles.clearButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.clearButtonText}>Limpar historico</Text>
            </Pressable>
          </View>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nenhuma operacao registrada</Text>
            <Text style={styles.emptyText}>
              Volte para a calculadora, faca algumas contas e depois abra esta
              tela novamente.
            </Text>
          </View>
        ) : (
          history.map((entry) => (
            <View key={entry.id} style={styles.historyItem}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyStamp}>{entry.createdAt}</Text>
                <Text style={styles.historyBadge}>Calculado</Text>
              </View>

              <Text style={styles.historyExpression}>{entry.expression}</Text>
              <Text style={styles.historyResult}>= {entry.result}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#090d18",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  card: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: "#11182a",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  eyebrow: {
    color: "#8f9bb8",
    fontSize: 11,
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 8,
    color: "#f7f8ff",
    fontSize: 28,
    fontWeight: "700",
  },
  description: {
    marginTop: 10,
    color: "#c0c8dd",
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    marginTop: 18,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  linkButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#2d1f5a",
    color: "#f5f2ff",
    fontWeight: "700",
    overflow: "hidden",
  },
  clearButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#f97316",
  },
  clearButtonText: {
    color: "#fff8f1",
    fontWeight: "700",
  },
  emptyState: {
    borderRadius: 24,
    padding: 22,
    backgroundColor: "#0d1323",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
  },
  emptyTitle: {
    color: "#f7f8ff",
    fontSize: 20,
    fontWeight: "700",
  },
  emptyText: {
    marginTop: 10,
    color: "#c0c8dd",
    fontSize: 15,
    lineHeight: 22,
  },
  historyItem: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: "#101728",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyStamp: {
    color: "#8f9bb8",
    fontSize: 12,
  },
  historyBadge: {
    color: "#f7c48c",
    fontSize: 12,
    fontWeight: "700",
  },
  historyExpression: {
    marginTop: 14,
    color: "#dfe5f8",
    fontSize: 18,
  },
  historyResult: {
    marginTop: 8,
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
});
