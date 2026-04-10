import { PropsWithChildren, createContext, useContext, useState } from "react";

export type HistoryEntry = {
  id: string;
  expression: string;
  result: string;
  createdAt: string;
};

type CalculatorContextValue = {
  history: HistoryEntry[];
  addHistoryEntry: (expression: string, result: string) => void;
  clearHistory: () => void;
};

const CalculatorContext = createContext<CalculatorContextValue | undefined>(
  undefined,
);

export function CalculatorProvider({ children }: PropsWithChildren) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  function addHistoryEntry(expression: string, result: string) {
    const createdAt = new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    setHistory((currentHistory) =>
      [
        {
          id: `${Date.now()}-${currentHistory.length}`,
          expression,
          result,
          createdAt,
        },
        ...currentHistory,
      ].slice(0, 10),
    );
  }

  function clearHistory() {
    setHistory([]);
  }

  return (
    <CalculatorContext.Provider
      value={{ history, addHistoryEntry, clearHistory }}
    >
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const context = useContext(CalculatorContext);

  if (!context) {
    throw new Error("useCalculator precisa ser usado dentro do provider.");
  }

  return context;
}
