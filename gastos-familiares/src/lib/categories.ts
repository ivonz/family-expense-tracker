import type { Category } from "../types/finance";

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; color: string }
> = {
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

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_CONFIG).map(
  ([value, { label }]) => ({
    value: value as Category,
    label,
  }),
);
