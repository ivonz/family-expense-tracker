import { Filter, X } from "lucide-react";
import type { Category } from "../../../types/finance";
import { CATEGORY_OPTIONS } from "../../../lib/categories";

interface ExpenseFiltersProps {
  selectedMonth: string; // Formato "YYYY-MM", ej: "2026-12"
  selectedCategory: Category | "all";
  onMonthChange: (month: string) => void;
  onCategoryChange: (category: Category | "all") => void;
}

export function ExpenseFilters({
  selectedMonth,
  selectedCategory,
  onMonthChange,
  onCategoryChange,
}: ExpenseFiltersProps) {
  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Filtro de Mes */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-slate-400" />
        <label
          htmlFor="month-filter"
          className="text-xs font-medium text-slate-600"
        >
          Mes:
        </label>
        <input
          id="month-filter"
          type="month"
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Filtro de Categoría (Píldoras) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => onCategoryChange("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
            selectedCategory === "all"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Todas
        </button>

        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => onCategoryChange(cat.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat.value
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat.label}
          </button>
        ))}

        {selectedCategory !== "all" && (
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            title="Limpiar filtro de categoría"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
