import { CATEGORY_COLORS, formatMoney } from '../utils/format';

function CategorySummary({ transactions, totalExpense, activeCategory, onSelectCategory }) {
  const categoryTotals = {};

  for (let i = 0; i < transactions.length; i++) {
    const item = transactions[i];
    if (item.type === 'expense') {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    }
  }

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Category Totals
        </h2>
        {activeCategory && activeCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory?.('All')}
            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Clear filter
          </button>
        )}
      </div>

      {sortedCategories.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Add an expense to see category totals.
        </p>
      ) : (
        <div className="space-y-2.5">
          {sortedCategories.map(([catName, catAmount]) => {
            const percent =
              totalExpense > 0 ? Math.round((catAmount / totalExpense) * 100) : 0;
            const color = CATEGORY_COLORS[catName] || '#3b82f6';
            const isSelected = activeCategory === catName;

            return (
              <button
                key={catName}
                type="button"
                onClick={() => onSelectCategory?.(isSelected ? 'All' : catName)}
                className={`w-full text-left p-2 rounded-xl transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/40 ring-1 ring-blue-300 dark:ring-blue-700'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {catName}
                  </span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-400 font-medium">
                    {formatMoney(catAmount)} ({percent}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full progress-fill"
                    style={{ width: `${percent}%`, backgroundColor: color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CategorySummary;
