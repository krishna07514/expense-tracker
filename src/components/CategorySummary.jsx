import { formatMoney } from '../utils/format';

function CategorySummary({ transactions, totalExpense }) {
  // group expenses by category
  const categoryTotals = {};

  for (let i = 0; i < transactions.length; i++) {
    const item = transactions[i];
    if (item.type === 'expense') {
      if (categoryTotals[item.category]) {
        categoryTotals[item.category] += item.amount;
      } else {
        categoryTotals[item.category] = item.amount;
      }
    }
  }

  // convert object to array and sort highest first
  const sortedCategories = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Expense Breakdown
      </h2>

      {sortedCategories.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Add an expense to see category totals.
        </p>
      ) : (
        <div className="space-y-3">
          {sortedCategories.map(([catName, catAmount]) => {
            const percent =
              totalExpense > 0
                ? Math.round((catAmount / totalExpense) * 100)
                : 0;

            return (
              <div key={catName}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-200">
                    {catName}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {formatMoney(catAmount)} ({percent}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CategorySummary;
