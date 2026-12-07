export type SplitType = "50_50" | "exact" | "individual";

export type Category =
  | "supermercado"
  | "hogar"
  | "facturas"
  | "ocio"
  | "transporte"
  | "salud"
  | "otros";

export interface Member {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number; // Importe total en euros
  category: Category;
  date: string; // Formato ISO: "2026-12-07"
  paidById: string; // ID del miembro que pagó el ticket
  splitType: SplitType;
  /**
   * Cuánto le corresponde asumir a cada miembro (en euros).
   * Ejemplo 50/50 de 100€ -> { "user_1": 50, "user_2": 50 }
   */
  shares: Record<string, number>;
}

export interface MonthlyIncome {
  id: string;
  profileId: string;
  month: string; // Formato "YYYY-MM"
  amount: number;
}
