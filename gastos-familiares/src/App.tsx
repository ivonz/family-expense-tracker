import { useState, useEffect, useMemo } from "react";
import { LogOut, Copy, Check } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./config/supabase";
import { calculateMonthlyBalance } from "./lib/balance";
import { AuthScreen } from "./features/auth/components/AuthScreen";
import { BalanceCards } from "./features/dashboard/components/BalanceCards";
import { MonthlyBudgetCard } from "./features/dashboard/components/MonthlyBudgetCard";
import { CategoryBreakdown } from "./features/dashboard/components/CategoryBreakdown";
import { ExpenseForm } from "./features/expenses/components/ExpenseForm";
import { ExpenseFilters } from "./features/expenses/components/ExpenseFilters";
import { ExpenseList } from "./features/expenses/components/ExpenseList";
import type { Category, Expense, Member, MonthlyIncome } from "./types/finance";

function getPreviousMonth(monthStr: string): string {
  const [year, month] = monthStr.split("-").map(Number);
  const date = new Date(year, month - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [household, setHousehold] = useState<{
    id: string;
    name: string;
    invite_code: string;
  } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<MonthlyIncome[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(
    "all",
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;

    async function loadHouseholdData() {
      const { data: profile } = await supabase
        .from("profiles")
        .select("household_id")
        .eq("id", session!.user.id)
        .single();

      if (!profile?.household_id) return;

      const [hhRes, membersRes, expensesRes, incomesRes] = await Promise.all([
        supabase
          .from("households")
          .select("*")
          .eq("id", profile.household_id)
          .single(),
        supabase
          .from("profiles")
          .select("id, name")
          .eq("household_id", profile.household_id),
        supabase
          .from("expenses")
          .select("*")
          .eq("household_id", profile.household_id)
          .order("date", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("monthly_incomes")
          .select("*")
          .eq("household_id", profile.household_id),
      ]);

      if (hhRes.data) setHousehold(hhRes.data);
      if (membersRes.data) setMembers(membersRes.data);
      if (expensesRes.data) {
        const formattedExpenses: Expense[] = expensesRes.data.map((row) => ({
          id: row.id,
          title: row.title,
          amount: Number(row.amount),
          category: row.category as Category,
          date: row.date,
          paidById: row.paid_by_id,
          splitType: row.split_type,
          shares: row.shares,
        }));
        setExpenses(formattedExpenses);
      }
      if (incomesRes.data) {
        const formattedIncomes: MonthlyIncome[] = incomesRes.data.map(
          (row) => ({
            id: row.id,
            profileId: row.profile_id,
            month: row.month,
            amount: Number(row.amount),
          }),
        );
        setIncomes(formattedIncomes);
      }
    }

    loadHouseholdData();
  }, [session]);

  const monthlyExpenses = useMemo(
    () => expenses.filter((exp) => exp.date.startsWith(selectedMonth)),
    [expenses, selectedMonth],
  );

  const filteredExpenses = useMemo(() => {
    if (selectedCategory === "all") return monthlyExpenses;
    return monthlyExpenses.filter((exp) => exp.category === selectedCategory);
  }, [monthlyExpenses, selectedCategory]);

  const summary = useMemo(
    () => calculateMonthlyBalance(monthlyExpenses, members),
    [monthlyExpenses, members],
  );

  const formattedMonthTitle = useMemo(() => {
    if (!selectedMonth) return "Todos los meses";
    const [year, month] = selectedMonth.split("-");
    const date = new Date(Number(year), Number(month) - 1, 1);
    return new Intl.DateTimeFormat("es-ES", {
      month: "long",
      year: "numeric",
    }).format(date);
  }, [selectedMonth]);

  const handleSaveIncome = async (
    profileId: string,
    month: string,
    amount: number,
  ) => {
    if (!household) return;

    const { data, error } = await supabase
      .from("monthly_incomes")
      .upsert(
        {
          household_id: household.id,
          profile_id: profileId,
          month,
          amount,
        },
        { onConflict: "household_id,profile_id,month" },
      )
      .select()
      .single();

    if (error || !data) {
      alert("Error al guardar el sueldo: " + error?.message);
      return;
    }

    const updatedItem: MonthlyIncome = {
      id: data.id,
      profileId: data.profile_id,
      month: data.month,
      amount: Number(data.amount),
    };

    setIncomes((prev) => {
      const exists = prev.some(
        (i) =>
          i.profileId === updatedItem.profileId &&
          i.month === updatedItem.month,
      );
      if (exists) {
        return prev.map((i) =>
          i.profileId === updatedItem.profileId && i.month === updatedItem.month
            ? updatedItem
            : i,
        );
      }
      return [...prev, updatedItem];
    });
  };

  const handleCopyPreviousMonth = async () => {
    if (!household) return;
    const prevMonth = getPreviousMonth(selectedMonth);
    const prevIncomes = incomes.filter((i) => i.month === prevMonth);

    for (const item of prevIncomes) {
      await handleSaveIncome(item.profileId, selectedMonth, item.amount);
    }
  };

  const handleAddExpense = async (newExpenseData: Omit<Expense, "id">) => {
    if (!household) return;

    const { data, error } = await supabase
      .from("expenses")
      .insert({
        household_id: household.id,
        title: newExpenseData.title,
        amount: newExpenseData.amount,
        category: newExpenseData.category,
        date: newExpenseData.date,
        paid_by_id: newExpenseData.paidById,
        split_type: newExpenseData.splitType,
        shares: newExpenseData.shares,
      })
      .select()
      .single();

    if (error || !data) {
      alert("Error al guardar el gasto: " + error?.message);
      return;
    }

    const created: Expense = {
      id: data.id,
      title: data.title,
      amount: Number(data.amount),
      category: data.category as Category,
      date: data.date,
      paidById: data.paid_by_id,
      splitType: data.split_type,
      shares: data.shares,
    };

    setExpenses((prev) => [created, ...prev]);
    setSelectedMonth(created.date.slice(0, 7));
  };

  const handleDeleteExpense = async (id: string) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) {
      alert("Error al eliminar: " + error.message);
      return;
    }
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  const handleCopyInviteCode = () => {
    if (!household?.invite_code) return;
    navigator.clipboard.writeText(household.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Cargando...
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {household?.name ?? "Gastos Familiares"}
            </h1>
            <p className="text-xs text-slate-500 capitalize">
              {formattedMonthTitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {household?.invite_code && (
              <button
                onClick={handleCopyInviteCode}
                title="Copiar código para invitar a tu pareja"
                className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-mono transition-colors cursor-pointer"
              >
                <span>Código: {household.invite_code}</span>
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            )}

            <button
              onClick={() => supabase.auth.signOut()}
              className="p-2 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <BalanceCards summary={summary} />
        <MonthlyBudgetCard
          selectedMonth={selectedMonth}
          members={members}
          incomes={incomes}
          totalSpent={summary.totalHouseholdSpent}
          onSaveIncome={handleSaveIncome}
          onCopyPreviousMonth={handleCopyPreviousMonth}
        />
        <CategoryBreakdown
          expenses={monthlyExpenses}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <ExpenseForm members={members} onAddExpense={handleAddExpense} />
        <ExpenseFilters
          selectedMonth={selectedMonth}
          selectedCategory={selectedCategory}
          onMonthChange={setSelectedMonth}
          onCategoryChange={setSelectedCategory}
        />
        <ExpenseList
          expenses={filteredExpenses}
          members={members}
          onDelete={handleDeleteExpense}
        />
      </main>
    </div>
  );
}

export default App;
