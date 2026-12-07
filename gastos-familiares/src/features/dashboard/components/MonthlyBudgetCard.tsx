import { useState } from "react";
import { Wallet, Copy, Check, Edit3, X } from "lucide-react";
import type { Member, MonthlyIncome } from "../../../types/finance";
import { formatCurrency } from "../../../lib/formatters";

interface MonthlyBudgetCardProps {
  selectedMonth: string; // "YYYY-MM"
  members: Member[];
  incomes: MonthlyIncome[]; // Ingresos de todos los meses
  totalSpent: number;
  onSaveIncome: (
    profileId: string,
    month: string,
    amount: number,
  ) => Promise<void>;
  onCopyPreviousMonth: () => Promise<void>;
}

function getPreviousMonth(monthStr: string): string {
  const [year, month] = monthStr.split("-").map(Number);
  const date = new Date(year, month - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function MonthlyBudgetCard({
  selectedMonth,
  members,
  incomes,
  totalSpent,
  onSaveIncome,
  onCopyPreviousMonth,
}: MonthlyBudgetCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftAmounts, setDraftAmounts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [copying, setCopying] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const currentMonthIncomes = incomes.filter(
    (inc) => inc.month === selectedMonth,
  );
  const totalIncome = currentMonthIncomes.reduce(
    (acc, inc) => acc + inc.amount,
    0,
  );
  const remaining = totalIncome - totalSpent;
  const spentRatio =
    totalIncome > 0 ? Math.min((totalSpent / totalIncome) * 100, 100) : 0;

  const prevMonth = getPreviousMonth(selectedMonth);
  const hasPreviousIncomes = incomes.some(
    (inc) => inc.month === prevMonth && inc.amount > 0,
  );

  const openEditor = () => {
    const initialDraft: Record<string, string> = {};
    members.forEach((m) => {
      const found = currentMonthIncomes.find((inc) => inc.profileId === m.id);
      initialDraft[m.id] =
        found && found.amount > 0 ? String(found.amount) : "";
    });
    setDraftAmounts(initialDraft);
    setIsEditing(true);
  };

  const handleSaveSingle = async (profileId: string) => {
    const numeric = parseFloat(draftAmounts[profileId] || "0");
    if (isNaN(numeric) || numeric < 0) return;
    setSavingId(profileId);
    try {
      await onSaveIncome(
        profileId,
        selectedMonth,
        Math.round(numeric * 100) / 100,
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleCopyClick = async () => {
    setCopying(true);
    try {
      await onCopyPreviousMonth();
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2000);
    } finally {
      setCopying(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 text-sm">
              Presupuesto y sueldos del mes
            </h2>
            <p className="text-xs text-slate-400">
              Compara los ingresos registrados frente al gasto total
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPreviousIncomes && (
            <button
              type="button"
              onClick={handleCopyClick}
              disabled={copying}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              title={`Copiar sueldos de ${prevMonth}`}
            >
              {copiedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copiados</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>{copying ? "Copiando..." : "Copiar mes anterior"}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => (isEditing ? setIsEditing(false) : openEditor())}
            className="inline-flex items-center gap-1.5 text-xs font-medium bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            {isEditing ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Cerrar</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                <span>Sueldos</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Ingresos del mes</p>
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(totalIncome)}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
            {members.map((m) => {
              const inc =
                currentMonthIncomes.find((i) => i.profileId === m.id)?.amount ??
                0;
              return (
                <span key={m.id}>
                  {m.name}:{" "}
                  <strong className="text-slate-700">
                    {formatCurrency(inc)}
                  </strong>
                </span>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Gastado hasta hoy</p>
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {totalIncome > 0
              ? `${((totalSpent / totalIncome) * 100).toFixed(0)}% del ingreso mensual`
              : "Añade sueldos para ver el %"}
          </p>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            remaining < 0
              ? "bg-rose-50/70 border-rose-200"
              : "bg-emerald-50/70 border-emerald-200"
          }`}
        >
          <p className="text-xs text-slate-600 mb-1">Disponible restante</p>
          <p
            className={`text-lg font-bold ${
              remaining < 0 ? "text-rose-700" : "text-emerald-700"
            }`}
          >
            {formatCurrency(remaining)}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {remaining < 0
              ? "Por encima del ingreso mensual"
              : "Margen libre este mes"}
          </p>
        </div>
      </div>

      {/* Barra de consumo del presupuesto */}
      {totalIncome > 0 && (
        <div className="mb-2">
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              style={{ width: `${spentRatio}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                totalSpent > totalIncome ? "bg-rose-500" : "bg-emerald-500"
              }`}
            />
          </div>
        </div>
      )}

      {/* Panel desplegable para editar sueldos del mes */}
      {isEditing && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
          <p className="text-xs font-medium text-slate-600">
            Sueldos netos para{" "}
            <span className="font-mono">{selectedMonth}</span>:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
              >
                <span className="text-xs font-semibold text-slate-700 min-w-20 truncate">
                  {member.name}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={draftAmounts[member.id] ?? ""}
                  onChange={(e) =>
                    setDraftAmounts((prev) => ({
                      ...prev,
                      [member.id]: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleSaveSingle(member.id)}
                  disabled={savingId === member.id}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {savingId === member.id ? "..." : "Guardar"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
