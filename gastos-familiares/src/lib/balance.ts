import type { Expense, Member } from "../types/finance";

export interface BalanceSummary {
  totalHouseholdSpent: number;
  memberBalances: {
    member: Member;
    totalPaid: number; // Cuánto dinero salió de su bolsillo
    totalShare: number; // Cuánto le tocaba pagar realmente
    netBalance: number; // Positivo = le deben dinero | Negativo = debe dinero
  }[];
}

export function calculateMonthlyBalance(
  expenses: Expense[],
  members: Member[],
): BalanceSummary {
  const totalHouseholdSpent = expenses.reduce(
    (sum, exp) => sum + exp.amount,
    0,
  );

  const memberBalances = members.map((member) => {
    const totalPaid = expenses
      .filter((exp) => exp.paidById === member.id)
      .reduce((sum, exp) => sum + exp.amount, 0);

    const totalShare = expenses.reduce(
      (sum, exp) => sum + (exp.shares[member.id] ?? 0),
      0,
    );

    const netBalance = Math.round((totalPaid - totalShare) * 100) / 100;

    return {
      member,
      totalPaid,
      totalShare,
      netBalance,
    };
  });

  return {
    totalHouseholdSpent,
    memberBalances,
  };
}
