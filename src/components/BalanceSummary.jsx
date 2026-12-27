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
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Balance</p>
        <p
          className={`text-2xl font-bold mt-1 ${
            balance < 0
              ? 'text-red-600 dark:text-red-400'
              : 'text-gray-900 dark:text-gray-100'
          }`}
        >
          {formatMoney(balance)}
        </p>
        {savingsRate !== null && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {savingsRate >= 0
              ? `Savings rate: ${savingsRate}%`
              : 'Spending exceeds income'}
          </p>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Income</p>
        <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
          {formatMoney(totalIncome)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {incomeCount} {incomeCount === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Expense</p>
        <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
          {formatMoney(totalExpense)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {expenseCount} {expenseCount === 1 ? 'entry' : 'entries'}
        </p>
      </div>
    </div>
  );
}

export default BalanceSummary;
