import { useMemo } from 'react';
import { formatMoney } from '../utils/format';

function InsightsStrip({ transactions, totalExpense }) {
  const insights = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense');

    if (expenses.length === 0) {
      return [
        { label: 'Top Category', value: '—', sub: 'No expenses yet' },
        { label: 'Avg. Expense', value: '₹0', sub: 'Per transaction' },
        { label: 'Largest Spend', value: '—', sub: 'Track expenses to see' },
        { label: 'Top Payment', value: '—', sub: 'UPI, Card, Cash...' },
      ];
    }

    const catMap = {};
    const payMap = {};
    let biggest = expenses[0];

    expenses.forEach((e) => {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
      const method = e.paymentMethod || 'UPI';
      payMap[method] = (payMap[method] || 0) + e.amount;
      if (e.amount > biggest.amount) biggest = e;
    });

    const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];
    const topPay = Object.entries(payMap).sort((a, b) => b[1] - a[1])[0];
    const avg = totalExpense / expenses.length;

    return [
      {
        label: 'Top Category',
        value: topCat[0],
        sub: `${formatMoney(topCat[1])} (${Math.round((topCat[1] / totalExpense) * 100)}%)`,
      },
      {
        label: 'Avg. Expense',
        value: formatMoney(avg),
        sub: `Across ${expenses.length} ${expenses.length === 1 ? 'entry' : 'entries'}`,
      },
      {
        label: 'Largest Spend',
        value: formatMoney(biggest.amount),
        sub: biggest.title,
      },
      {
        label: 'Top Payment',
        value: topPay[0],
        sub: `${formatMoney(topPay[1])} spent`,
      },
    ];
  }, [transactions, totalExpense]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
      {insights.map((item) => (
        <div
          key={item.label}
          className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {item.label}
          </p>
          <p className="tabular-nums text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 truncate">
            {item.value}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {item.sub}
          </p>
        </div>
      ))}
    </div>
  );
}

export default InsightsStrip;
