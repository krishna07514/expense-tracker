import { formatMoney } from '../utils/format';

function BalanceSummary({
  balance,
  totalIncome,
  totalExpense,
  incomeCount,
  expenseCount,
}) {
  const savingsRate =
    totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-5 text-white shadow-lg shadow-blue-600/15">
        <div className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/15 blur-xl" />
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
          Net Balance
        </p>
        <p className="tabular-nums text-3xl font-extrabold mt-1.5 tracking-tight">
          {formatMoney(balance)}
        </p>
        <p className="text-xs text-blue-100/90 mt-2">
          {savingsRate === null
            ? 'Add income to track savings rate'
            : savingsRate >= 0
            ? `Savings rate: ${savingsRate}% of income`
            : 'Spending exceeds income'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Income
          </p>
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
            ↓
          </span>
        </div>
        <p className="tabular-nums text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1.5 tracking-tight">
          {formatMoney(totalIncome)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          {incomeCount} {incomeCount === 1 ? 'entry' : 'entries'} recorded
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Expense
          </p>
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-sm font-bold">
            ↑
          </span>
        </div>
        <p className="tabular-nums text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 mt-1.5 tracking-tight">
          {formatMoney(totalExpense)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          {expenseCount} {expenseCount === 1 ? 'entry' : 'entries'} recorded
        </p>
      </div>
    </div>
  );
}

export default BalanceSummary;
