import { useState, useMemo } from "react";
import { MOCK_EXPENSES, MOCK_MEMBERS } from "./lib/mockData";
import { calculateMonthlyBalance } from "./lib/balance";
import { BalanceCards } from "./features/dashboard/components/BalanceCards";
import { ExpenseForm } from "./features/expenses/components/ExpenseForm";
import { ExpenseFilters } from "./features/expenses/components/ExpenseFilters";
import { ExpenseList } from "./features/expenses/components/ExpenseList";
import type { Category, Expense } from "./types/finance";

export function App() {
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);

  // Estados de los filtros (por defecto el mes actual en formato "YYYY-MM")
  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(
    "all",
  );

  // 1. Gastos filtrados solo por mes (para calcular el balance mensual real)
  const monthlyExpenses = useMemo(
    () => expenses.filter((exp) => exp.date.startsWith(selectedMonth)),
    [expenses, selectedMonth],
  );

  // 2. Gastos filtrados por mes Y categoría (para mostrar en la lista)
  const filteredExpenses = useMemo(() => {
    if (selectedCategory === "all") return monthlyExpenses;
    return monthlyExpenses.filter((exp) => exp.category === selectedCategory);
  }, [monthlyExpenses, selectedCategory]);

  // 3. Resumen financiero del mes seleccionado
  const summary = useMemo(
    () => calculateMonthlyBalance(monthlyExpenses, MOCK_MEMBERS),
    [monthlyExpenses],
  );

  // Formateamos el título del mes seleccionado para la cabecera (ej. "diciembre de 2026")
  const formattedMonthTitle = useMemo(() => {
    if (!selectedMonth) return "Todos los meses";
    const [year, month] = selectedMonth.split("-");
    const date = new Date(Number(year), Number(month) - 1, 1);
    return new Intl.DateTimeFormat("es-ES", {
      month: "long",
      year: "numeric",
    }).format(date);
  }, [selectedMonth]);

  const handleAddExpense = (newExpenseData: Omit<Expense, "id">) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: crypto.randomUUID(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    // Si añades un gasto de otro mes, cambiamos automáticamente la vista a ese mes
    setSelectedMonth(newExpense.date.slice(0, 7));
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
            <p className="text-xs text-slate-500 capitalize">
              {formattedMonthTitle}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <BalanceCards summary={summary} />
        <ExpenseForm members={MOCK_MEMBERS} onAddExpense={handleAddExpense} />
        <ExpenseFilters
          selectedMonth={selectedMonth}
          selectedCategory={selectedCategory}
          onMonthChange={setSelectedMonth}
          onCategoryChange={setSelectedCategory}
        />
        <ExpenseList
          expenses={filteredExpenses}
          members={MOCK_MEMBERS}
          onDelete={handleDeleteExpense}
        />
      </main>
    </div>
  );
}

export default App;
