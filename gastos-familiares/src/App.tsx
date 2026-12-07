import { useState, useMemo } from "react";
import { MOCK_EXPENSES, MOCK_MEMBERS } from "./lib/mockData";
import { calculateMonthlyBalance } from "./lib/balance";
import { BalanceCards } from "./features/dashboard/components/BalanceCards";
import { ExpenseForm } from "./features/expenses/components/ExpenseForm";
import { ExpenseList } from "./features/expenses/components/ExpenseList";
import type { Expense } from "./types/finance";

export function App() {
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);

  const summary = useMemo(
    () => calculateMonthlyBalance(expenses, MOCK_MEMBERS),
    [expenses],
  );

  const handleAddExpense = (newExpenseData: Omit<Expense, "id">) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: crypto.randomUUID(), // Genera un ID único nativo del navegador
    };
    // Añadimos el nuevo gasto al principio de la lista
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Gastos Familiares
            </h1>
            <p className="text-xs text-slate-500">Diciembre 2026</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <BalanceCards summary={summary} />
        <ExpenseForm members={MOCK_MEMBERS} onAddExpense={handleAddExpense} />
        <ExpenseList
          expenses={expenses}
          members={MOCK_MEMBERS}
          onDelete={handleDeleteExpense}
        />
      </main>
    </div>
  );
}

export default App;
