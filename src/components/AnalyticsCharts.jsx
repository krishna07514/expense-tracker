import { useMemo, useState } from 'react';
import {
  CATEGORY_COLORS,
  formatCompactMoney,
  formatMoney,
  formatMonth,
} from '../utils/format';

function ExpenseDonutChart({ transactions, totalExpense, onSelectCategory }) {
  const [hovered, setHovered] = useState(null);
  const size = 176;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const map = {};
    transactions.forEach((item) => {
      if (item.type === 'expense') {
        map[item.category] = (map[item.category] || 0) + item.amount;
      }
    });

    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    let offset = 0;

    return sorted.map(([name, amount]) => {
      const percent = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
      const length = totalExpense > 0 ? (amount / totalExpense) * circumference : 0;
      const seg = {
        name,
        amount,
        percent,
        color: CATEGORY_COLORS[name] || '#64748b',
        dashArray: `${Math.max(0, length - 2)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [transactions, totalExpense, circumference]);

  const active = hovered ? segments.find((s) => s.name === hovered) : null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Spending Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click a slice or legend item to filter
          </p>
        </div>
      </div>

      {segments.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          Add expenses to visualize your spending chart.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative shrink-0">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-100 dark:text-slate-800"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hovered === seg.name ? strokeWidth + 5 : strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHovered(seg.name)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onSelectCategory?.(seg.name)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="tabular-nums text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                {active ? formatCompactMoney(active.amount) : formatCompactMoney(totalExpense)}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[96px]">
                {active ? `${active.name} (${active.percent}%)` : 'Total Spent'}
              </span>
            </div>
          </div>

          <ul className="w-full space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {segments.map((seg) => (
              <li key={seg.name}>
                <button
                  type="button"
                  onMouseEnter={() => setHovered(seg.name)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onSelectCategory?.(seg.name)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                    hovered === seg.name
                      ? 'bg-slate-100 dark:bg-slate-800'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                      {seg.name}
                    </span>
                  </span>
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-white shrink-0">
                    {formatMoney(seg.amount)}{' '}
                    <span className="font-normal text-slate-400">({seg.percent}%)</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MonthlyComparisonChart({ allTransactions }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const monthsData = useMemo(() => {
    const map = {};
    allTransactions.forEach((item) => {
      const m = item.date?.slice(0, 7);
      if (!m) return;
      if (!map[m]) map[m] = { month: m, income: 0, expense: 0 };
      if (item.type === 'income') map[m].income += item.amount;
      else map[m].expense += item.amount;
    });
    return Object.values(map)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [allTransactions]);

  const maxVal = Math.max(
    1,
    ...monthsData.map((d) => Math.max(d.income, d.expense))
  );

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Income vs Expense
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly comparison (up to last 6 months)
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Income
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Expense
          </span>
        </div>
      </div>

      {monthsData.length === 0 ? (
        <div className="flex-1 min-h-44 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          Add entries across months to see trends.
        </div>
      ) : (
        <div className="relative flex-1 flex items-end justify-around gap-3 pt-10 pb-1 min-h-[188px]">
          {/* Horizontal grid lines */}
          <div className="pointer-events-none absolute inset-x-0 top-8 bottom-7 flex flex-col justify-between">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="border-t border-dashed border-slate-200/80 dark:border-slate-800"
              />
            ))}
          </div>

          {monthsData.map((d) => {
            const incPct = Math.round((d.income / maxVal) * 100);
            const expPct = Math.round((d.expense / maxVal) * 100);
            const isHover = hoveredMonth === d.month;

            return (
              <div
                key={d.month}
                onMouseEnter={() => setHoveredMonth(d.month)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="relative z-10 flex flex-col items-center flex-1 max-w-[84px] h-full justify-end"
              >
                {isHover && (
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-2.5 py-1 text-[10px] font-semibold shadow-lg z-20">
                    +{formatCompactMoney(d.income)} / -{formatCompactMoney(d.expense)}
                  </div>
                )}

                <div className="flex items-end justify-center gap-1.5 w-full h-36">
                  <div
                    className={`w-3.5 sm:w-5 rounded-t-md bg-emerald-500 transition-all duration-500 ${
                      isHover ? 'opacity-100 scale-y-[1.02]' : 'opacity-90'
                    }`}
                    style={{ height: d.income > 0 ? `${Math.max(6, incPct)}%` : '3px' }}
                    title={`Income: ${formatMoney(d.income)}`}
                  />
                  <div
                    className={`w-3.5 sm:w-5 rounded-t-md bg-rose-500 transition-all duration-500 ${
                      isHover ? 'opacity-100 scale-y-[1.02]' : 'opacity-90'
                    }`}
                    style={{ height: d.expense > 0 ? `${Math.max(6, expPct)}%` : '3px' }}
                    title={`Expense: ${formatMoney(d.expense)}`}
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {formatMonth(d.month).split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AnalyticsCharts({
  monthTransactions,
  allTransactions,
  totalExpense,
  onSelectCategory,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
      <ExpenseDonutChart
        transactions={monthTransactions}
        totalExpense={totalExpense}
        onSelectCategory={onSelectCategory}
      />
      <MonthlyComparisonChart allTransactions={allTransactions} />
    </div>
  );
}

export default AnalyticsCharts;
