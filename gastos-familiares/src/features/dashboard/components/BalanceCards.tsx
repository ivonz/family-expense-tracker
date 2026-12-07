import { Wallet, ArrowLeftRight, Users } from "lucide-react";
import type { BalanceSummary } from "../../../lib/balance";
import { formatCurrency } from "../../../lib/formatters";

interface BalanceCardsProps {
  summary: BalanceSummary;
}

export function BalanceCards({ summary }: BalanceCardsProps) {
  const { totalHouseholdSpent, memberBalances } = summary;

  // Buscamos si alguien tiene saldo positivo (le deben dinero)
  const creditor = memberBalances.find((m) => m.netBalance > 0);
  const debtor = memberBalances.find((m) => m.netBalance < 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {/* Tarjeta 1: Gasto Total */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-500">
            Gasto Total del Mes
          </span>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl font-bold text-slate-900">
          {formatCurrency(totalHouseholdSpent)}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Suma de todos los movimientos
        </p>
      </div>

      {/* Tarjeta 2: Balance Neto (Liquidación) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-500">
            Estado de Cuentas
          </span>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
        </div>
        {creditor && debtor ? (
          <>
            <p className="text-xl font-bold text-slate-900">
              {debtor.member.name} debe {formatCurrency(creditor.netBalance)}
            </p>
            <p className="text-xs text-emerald-600 font-medium mt-1">
              a {creditor.member.name} para cuadrar el mes
            </p>
          </>
        ) : (
          <>
            <p className="text-xl font-bold text-emerald-600">
              ¡Cuentas cuadradas!
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Nadie debe nada ahora mismo
            </p>
          </>
        )}
      </div>

      {/* Tarjeta 3: Desglose por persona */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">
            Pagado por cada uno
          </span>
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="space-y-2">
          {memberBalances.map(({ member, totalPaid, totalShare }) => (
            <div
              key={member.id}
              className="flex justify-between items-center text-sm"
            >
              <span className="font-medium text-slate-700">{member.name}</span>
              <div className="text-right">
                <span className="font-bold text-slate-900">
                  {formatCurrency(totalPaid)}
                </span>
                <span className="text-xs text-slate-400 ml-1">
                  (le tocaba {formatCurrency(totalShare)})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
