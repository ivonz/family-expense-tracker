import type { Expense, Member } from "../types/finance";

export const MOCK_MEMBERS: Member[] = [
  { id: "user_1", name: "Tú" },
  { id: "user_2", name: "Pareja" },
];

export const MOCK_EXPENSES: Expense[] = [
  {
    id: "1",
    title: "Compra semanal Mercadona",
    amount: 94.5,
    category: "supermercado",
    date: "2026-12-05",
    paidById: "user_1",
    splitType: "50_50",
    shares: { user_1: 47.25, user_2: 47.25 },
  },
  {
    id: "2",
    title: "Factura Luz + Internet",
    amount: 112.0,
    category: "facturas",
    date: "2026-12-03",
    paidById: "user_2",
    splitType: "50_50",
    shares: { user_1: 56.0, user_2: 56.0 },
  },
  {
    id: "3",
    title: "Cena viernes",
    amount: 48.0,
    category: "ocio",
    date: "2026-12-04",
    paidById: "user_1",
    splitType: "50_50",
    shares: { user_1: 24.0, user_2: 24.0 },
  },
  {
    id: "4",
    title: "Peluquería (Gasto individual)",
    amount: 25.0,
    category: "otros",
    date: "2026-12-02",
    paidById: "user_2",
    splitType: "individual",
    shares: { user_1: 0, user_2: 25.0 },
  },
  {
    id: "5",
    title: "Compra grande noviembre",
    amount: 135.2,
    category: "supermercado",
    date: "2026-11-22",
    paidById: "user_2",
    splitType: "50_50",
    shares: { user_1: 67.6, user_2: 67.6 },
  },
  {
    id: "6",
    title: "Gasolina viaje",
    amount: 60.0,
    category: "transporte",
    date: "2026-11-15",
    paidById: "user_1",
    splitType: "50_50",
    shares: { user_1: 30.0, user_2: 30.0 },
  },
];
