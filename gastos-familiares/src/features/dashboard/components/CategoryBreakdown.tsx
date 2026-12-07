import { useMemo } from "react";
import { PieChart } from "lucide-react";
import type { Category, Expense } from "../../../types/finance";
import { CATEGORY_CONFIG } from "../../../lib/categories";
import { formatCurrency } from "../../../lib/formatters";

interface CategoryBreakdownProps {
  expenses: Expense[];
  selectedCategory: Category | "all";
  onSelectCategory: (category: Category | "all") => void;
}

export function CategoryBreakdown({
  expenses,
  selectedCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const breakdown = useMemo(() => {
    const total = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    if (total === 0) return [];

    const totalsByCategory = new Map<Category, number>();
    for (const exp of expenses) {
      totalsByCategory.set(
        exp.category,
        (totalsByCategory.get(exp.category) ?? 0) + exp.amount,
      );
    }

    return Array.from(totalsByCategory.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: (amount / total) * 100,
        config: CATEGORY_CONFIG[category],
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  if (breakdown.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 text-sm">
              Distribución por categoría
            </h2>
            <p className="text-xs text-slate-400">
              Pulsa una categoría para filtrar los movimientos
            </p>
          </div>
        </div>

        {selectedCategory !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Ver todas
          </button>
        )}
      </div>

      {/* Barra apilada global */}
      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex mb-5">
        {breakdown.map(({ category, percentage, config }) => (
          <div
            key={category}
            style={{ width: `${percentage}%` }}
            className={`${config.barColor} transition-all duration-300`}
            title={`${config.label}: ${percentage.toFixed(1)}%`}
          />
        ))}
      </div>

      {/* Lista detallada con barras individuales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
        {breakdown.map(({ category, amount, percentage, config }) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(isSelected ? "all" : category)}
              className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? "border-indigo-300 bg-indigo-50/50"
                  : "border-transparent hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${config.barColor}`}
                  />
                  <span className="font-medium text-slate-700">
                    {config.label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {formatCurrency(amount)}
                  </span>
                  <span className="text-slate-400 w-10 text-right">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${percentage}%` }}
                  className={`h-full rounded-full ${config.barColor} transition-all duration-300`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
