import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCalculator } from "@/context/calculator-context";

type ButtonType = "digit" | "operator" | "utility" | "accent";

type CalculatorButton = {
  label: string;
  type: ButtonType;
  wide?: boolean;
};

const OPERATORS = ["+", "-", "×", "÷"];

const BUTTON_ROWS: CalculatorButton[][] = [
  [
    { label: "AC", type: "utility" },
    { label: "DEL", type: "utility" },
    { label: "%", type: "utility" },
    { label: "÷", type: "operator" },
  ],
  [
    { label: "7", type: "digit" },
    { label: "8", type: "digit" },
    { label: "9", type: "digit" },
    { label: "×", type: "operator" },
  ],
  [
    { label: "4", type: "digit" },
    { label: "5", type: "digit" },
    { label: "6", type: "digit" },
    { label: "-", type: "operator" },
  ],
  [
    { label: "1", type: "digit" },
    { label: "2", type: "digit" },
    { label: "3", type: "digit" },
    { label: "+", type: "operator" },
  ],
  [
    { label: "0", type: "digit", wide: true },
    { label: ".", type: "digit" },
    { label: "=", type: "accent" },
  ],
];

function isOperator(value: string) {
  return OPERATORS.includes(value);
}

function formatResult(value: number) {
  if (!Number.isFinite(value)) {
    return "Erro";
  }

  return Number(value.toFixed(10)).toString();
}

function tokenize(expression: string) {
  const tokens: string[] = [];
  let currentNumber = "";

  for (const character of expression) {
    if (/[0-9.]/.test(character)) {
      currentNumber += character;
      continue;
    }

    if (!isOperator(character)) {
      return null;
    }

    if (!currentNumber) {
      return null;
    }

    tokens.push(currentNumber, character);
    currentNumber = "";
  }

  if (!currentNumber) {
    return null;
  }

  tokens.push(currentNumber);
  return tokens;
}

function applyOperation(left: number, right: number, operator: string) {
  if (operator === "+") {
    return left + right;
  }

  if (operator === "-") {
    return left - right;
  }

  if (operator === "×") {
    return left * right;
  }

  if (operator === "÷") {
    if (right === 0) {
      return null;
    }

    return left / right;
  }

  return null;
}

function evaluateExpression(expression: string) {
  const tokens = tokenize(expression);

  if (!tokens) {
    return null;
  }

  const values: number[] = [];
  const operators: string[] = [];
  const precedence: Record<string, number> = {
    "+": 1,
    "-": 1,
    "×": 2,
    "÷": 2,
  };

  function collapseTopOperation() {
    const operator = operators.pop();
    const right = values.pop();
    const left = values.pop();

    if (operator === undefined || left === undefined || right === undefined) {
      return false;
    }

    const result = applyOperation(left, right, operator);

    if (result === null) {
      return false;
    }

    values.push(result);
    return true;
  }

  for (const token of tokens) {
    if (!isOperator(token)) {
      values.push(Number(token));
      continue;
    }

    while (
      operators.length > 0 &&
      precedence[operators[operators.length - 1]] >= precedence[token]
    ) {
      if (!collapseTopOperation()) {
        return null;
      }
    }

    operators.push(token);
  }

  while (operators.length > 0) {
    if (!collapseTopOperation()) {
      return null;
    }
  }

  if (values.length !== 1) {
    return null;
  }

  return values[0];
}

function getTrailingNumber(expression: string) {
  const match = expression.match(/(\d+(\.\d+)?)$/);
  return match?.[0] ?? "";
}

function getPreview(expression: string) {
  if (!expression) {
    return "0";
  }

  const sanitizedExpression = isOperator(expression.slice(-1))
    ? expression.slice(0, -1)
    : expression;

  if (!sanitizedExpression) {
    return "0";
  }

  const result = evaluateExpression(sanitizedExpression);

  if (result === null) {
    const trailingNumber = getTrailingNumber(sanitizedExpression);
    return trailingNumber || "0";
  }

  return formatResult(result);
}

function applyPercent(expression: string) {
  const trailingNumber = getTrailingNumber(expression);

  if (!trailingNumber) {
    return expression;
  }

  const percentValue = formatResult(Number(trailingNumber) / 100);

  return `${expression.slice(0, -trailingNumber.length)}${percentValue}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { addHistoryEntry, history } = useCalculator();
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [justSolved, setJustSolved] = useState(false);

  function syncExpression(nextExpression: string) {
    setExpression(nextExpression);
    setDisplay(getPreview(nextExpression));
  }

  function handleDigit(label: string) {
    const nextExpression = justSolved ? label : `${expression}${label}`;
    syncExpression(nextExpression);
    setJustSolved(false);
  }

  function handleOperator(label: string) {
    const baseExpression = justSolved ? display : expression;

    if (!baseExpression || display === "Erro") {
      return;
    }

    if (isOperator(baseExpression.slice(-1))) {
      syncExpression(`${baseExpression.slice(0, -1)}${label}`);
    } else {
      syncExpression(`${baseExpression}${label}`);
    }

    setJustSolved(false);
  }

  function handleDecimal() {
    const baseExpression = justSolved ? "" : expression;
    const trailingNumber = getTrailingNumber(baseExpression);

    if (trailingNumber.includes(".")) {
      return;
    }

    if (!baseExpression || isOperator(baseExpression.slice(-1))) {
      syncExpression(`${baseExpression}0.`);
    } else {
      syncExpression(`${baseExpression}.`);
    }

    setJustSolved(false);
  }

  function handleDelete() {
    if (justSolved) {
      setExpression("");
      setDisplay("0");
      setJustSolved(false);
      return;
    }

    syncExpression(expression.slice(0, -1));
  }

  function handleClear() {
    setExpression("");
    setDisplay("0");
    setJustSolved(false);
  }

  function handlePercent() {
    if (!expression || justSolved) {
      return;
    }

    syncExpression(applyPercent(expression));
  }

  function handleEquals() {
    const result = evaluateExpression(expression);

    if (result === null) {
      setDisplay("Erro");
      setJustSolved(true);
      return;
    }

    const resultText = formatResult(result);
    addHistoryEntry(expression, resultText);
    setExpression(resultText);
    setDisplay(resultText);
    setJustSolved(true);
  }

  function handleButtonPress(button: CalculatorButton) {
    if (button.label === "AC") {
      handleClear();
      return;
    }

    if (button.label === "DEL") {
      handleDelete();
      return;
    }

    if (button.label === "%") {
      handlePercent();
      return;
    }

    if (button.label === "=") {
      handleEquals();
      return;
    }

    if (button.label === ".") {
      handleDecimal();
      return;
    }

    if (isOperator(button.label)) {
      handleOperator(button.label);
      return;
    }

    handleDigit(button.label);
  }

  const lastEntry = history[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>
        <View style={[styles.ambientOrb, styles.ambientOrbPrimary]} />
        <View style={[styles.ambientOrb, styles.ambientOrbSecondary]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.phoneShell}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.eyebrow}>CALCULADORA</Text>
              <Text style={styles.heroTitle}>Operacoes rapidas</Text>
            </View>

            <Pressable
              onPress={() => router.push("/historico")}
              style={({ pressed }) => [
                styles.headerButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.headerButtonText}>Abrir historico</Text>
            </Pressable>
          </View>

          <Link href="/historico" style={styles.linkText}>
            Navegar por Link
          </Link>

          <View style={styles.displayCard}>
            <Text style={styles.displayLabel}>Expressao</Text>
            <Text numberOfLines={2} style={styles.expressionText}>
              {expression || "Toque nos botoes para comecar"}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.displayLabel}>Resultado</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.resultText}>
              {display}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Ultima operacao</Text>
              <Text numberOfLines={1} style={styles.summaryValue}>
                {lastEntry ? `${lastEntry.expression} = ${lastEntry.result}` : "Sem calculos ainda"}
              </Text>
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Historico salvo</Text>
              <Text style={styles.summaryValue}>{history.length} item(ns)</Text>
            </View>
          </View>

          <View style={styles.keypad}>
            {BUTTON_ROWS.map((row, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.keypadRow}>
                {row.map((button) => (
                  <Pressable
                    key={button.label}
                    onPress={() => handleButtonPress(button)}
                    style={({ pressed }) => [
                      styles.keyButton,
                      button.type === "operator" && styles.operatorButton,
                      button.type === "utility" && styles.utilityButton,
                      button.type === "accent" && styles.accentButton,
                      button.wide && styles.wideButton,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.keyButtonText,
                        button.type === "utility" && styles.utilityButtonText,
                        button.type === "accent" && styles.accentButtonText,
                      ]}
                    >
                      {button.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#090d18",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#090d18",
  },
  ambientOrb: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.5,
  },
  ambientOrbPrimary: {
    height: 220,
    width: 220,
    backgroundColor: "#6938ef",
    top: 60,
    right: -50,
  },
  ambientOrbSecondary: {
    height: 260,
    width: 260,
    backgroundColor: "#ff7849",
    bottom: 40,
    left: -80,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  phoneShell: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    borderRadius: 32,
    padding: 22,
    backgroundColor: "rgba(13, 18, 32, 0.92)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    gap: 16,
    boxShadow: "0px 16px 40px rgba(0, 0, 0, 0.32)",
    elevation: 18,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    color: "#8f9bb8",
    fontSize: 11,
    letterSpacing: 1.4,
  },
  heroTitle: {
    marginTop: 6,
    color: "#f7f8ff",
    fontSize: 26,
    fontWeight: "700",
    maxWidth: 220,
  },
  headerButton: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#f97316",
  },
  headerButtonText: {
    color: "#fff8f1",
    fontSize: 12,
    fontWeight: "700",
  },
  linkText: {
    color: "#9caeff",
    fontSize: 13,
    fontWeight: "600",
  },
  displayCard: {
    borderRadius: 28,
    padding: 20,
    backgroundColor: "#11182a",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
    minHeight: 190,
    justifyContent: "flex-end",
  },
  displayLabel: {
    color: "#7d89aa",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  expressionText: {
    marginTop: 8,
    color: "#c3cbe2",
    fontSize: 18,
    minHeight: 48,
  },
  divider: {
    height: 1,
    marginVertical: 18,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  resultText: {
    marginTop: 10,
    color: "#ffffff",
    fontSize: 48,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 20,
    padding: 14,
    backgroundColor: "#0d1323",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
  },
  summaryLabel: {
    color: "#8290b4",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  summaryValue: {
    marginTop: 8,
    color: "#eef2ff",
    fontSize: 14,
    fontWeight: "600",
  },
  keypad: {
    gap: 12,
  },
  keypadRow: {
    flexDirection: "row",
    gap: 12,
  },
  keyButton: {
    flex: 1,
    minHeight: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#182136",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.04)",
  },
  utilityButton: {
    backgroundColor: "#222d44",
  },
  operatorButton: {
    backgroundColor: "#2d1f5a",
  },
  accentButton: {
    backgroundColor: "#f97316",
  },
  wideButton: {
    flex: 2,
    alignItems: "flex-start",
    paddingLeft: 28,
  },
  keyButtonText: {
    color: "#f6f7fb",
    fontSize: 24,
    fontWeight: "700",
  },
  utilityButtonText: {
    color: "#cbd5f5",
    fontSize: 18,
  },
  accentButtonText: {
    color: "#fff8f1",
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
});
