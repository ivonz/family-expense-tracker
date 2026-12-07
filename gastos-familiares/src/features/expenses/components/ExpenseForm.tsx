import { useState } from "react";
import { PlusCircle } from "lucide-react";
import type {
  Category,
  Expense,
  Member,
  SplitType,
} from "../../../types/finance";

interface ExpenseFormProps {
  members: Member[];
  onAddExpense: (expense: Omit<Expense, "id">) => void;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "supermercado", label: "Supermercado" },
  { value: "hogar", label: "Hogar" },
  { value: "facturas", label: "Facturas" },
  { value: "ocio", label: "Ocio" },
  { value: "transporte", label: "Transporte" },
  { value: "salud", label: "Salud" },
  { value: "otros", label: "Otros" },
];

export function ExpenseForm({ members, onAddExpense }: ExpenseFormProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("supermercado");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [paidById, setPaidById] = useState(members[0]?.id ?? "");
  const [splitType, setSplitType] = useState<SplitType>("50_50");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numericAmount) || numericAmount <= 0) return;

    // Calculamos cuánto le corresponde a cada uno
    const shares: Record<string, number> = {};

    if (splitType === "50_50") {
      const half = Math.round((numericAmount / 2) * 100) / 100;
      const remainder = Math.round((numericAmount - half) * 100) / 100; // Evita perder 1 céntimo en impares
      shares[members[0].id] = half;
      shares[members[1].id] = remainder;
    } else {
      // Individual: quien lo pagó asume el 100% del coste (no genera deuda)
      members.forEach((m) => {
        shares[m.id] = m.id === paidById ? numericAmount : 0;
      });
    }

    onAddExpense({
      title: title.trim(),
      amount: numericAmount,
      category,
      date,
      paidById,
      splitType,
      shares,
    });

    // Limpiamos solo concepto e importe para agilizar si metes varios tickets seguidos
    setTitle("");
    setAmount("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8"
    >
      <h2 className="font-semibold text-slate-800 mb-4">Añadir nuevo gasto</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {/* Concepto */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Concepto
          </label>
          <input
            type="text"
            required
            placeholder="Ej. Compra semanal, Gasolina, Luz..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Importe */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Importe (€)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Categoría */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Categoría
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Fecha */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Fecha
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Quién pagó */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Pagado por
          </label>
          <select
            value={paidById}
            onChange={(e) => setPaidById(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selector de reparto y botón enviar */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-xs font-medium text-slate-600">Reparto:</span>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="splitType"
              checked={splitType === "50_50"}
              onChange={() => setSplitType("50_50")}
              className="text-indigo-600 focus:ring-indigo-500"
            />
            <span>50% / 50% (Compartido)</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="splitType"
              checked={splitType === "individual"}
              onChange={() => setSplitType("individual")}
              className="text-indigo-600 focus:ring-indigo-500"
            />
            <span>Individual (100% quien paga)</span>
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          Añadir gasto
        </button>
      </div>
    </form>
  );
}
