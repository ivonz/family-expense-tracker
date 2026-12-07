import { Trash2 } from "lucide-react";
import type { Expense, Member, Category } from "../../../types/finance";
import { formatCurrency, formatDate } from "../../../lib/formatters";

interface ExpenseListProps {
  expenses: Expense[];
  members: Member[];
  onDelete: (id: string) => void;
}

const CATEGORY_LABELS: Record<Category, { label: string; color: string }> = {
  supermercado: {
    label: "Supermercado",
    color: "bg-emerald-100 text-emerald-700",
  },
  hogar: { label: "Hogar", color: "bg-blue-100 text-blue-700" },
  facturas: { label: "Facturas", color: "bg-amber-100 text-amber-700" },
  ocio: { label: "Ocio", color: "bg-purple-100 text-purple-700" },
  transporte: { label: "Transporte", color: "bg-cyan-100 text-cyan-700" },
  salud: { label: "Salud", color: "bg-rose-100 text-rose-700" },
  otros: { label: "Otros", color: "bg-slate-100 text-slate-700" },
};

export function ExpenseList({ expenses, members, onDelete }: ExpenseListProps) {
  const getMemberName = (id: string) =>
    members.find((m) => m.id === id)?.name ?? "Desconocido";

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <p className="text-slate-500">No hay gastos registrados este mes.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">Movimientos recientes</h2>
        <span className="text-xs font-medium text-slate-400">
          {expenses.length} {expenses.length === 1 ? "gasto" : "gastos"}
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {expenses.map((expense) => {
          const cat = CATEGORY_LABELS[expense.category];
          return (
            <div
              key={expense.id}
              className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="text-xs font-medium text-slate-400 w-12">
                  {formatDate(expense.date)}
                </div>
                <div>
                  <p className="font-medium text-slate-900">{expense.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${cat.color}`}
                    >
                      {cat.label}
                    </span>
                    <span className="text-xs text-slate-500">
                      Pagado por{" "}
                      <strong className="font-medium">
                        {getMemberName(expense.paidById)}
                      </strong>
                      {expense.splitType === "50_50"
                        ? " · 50/50"
                        : " · Individual"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-bold text-slate-900">
                  {formatCurrency(expense.amount)}
                </span>
                <button
                  onClick={() => onDelete(expense.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                  title="Eliminar gasto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
