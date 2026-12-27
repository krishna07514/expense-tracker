import { useState } from 'react';
import { formatMoney } from '../utils/format';

function BudgetCard({ budget, onSaveBudget, totalExpense, selectedMonthLabel }) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(budget > 0 ? String(budget) : '');
  const [error, setError] = useState('');

  const percent =
    budget > 0 ? Math.round((totalExpense / budget) * 100) : 0;
  const barWidth = Math.min(percent, 100);
  const remaining = budget - totalExpense;

  // simple color based on how much budget is used
  let barColor = 'bg-green-500';
  let statusTextColor = 'text-green-700 dark:text-green-400';
  if (percent >= 100) {
    barColor = 'bg-red-500';
    statusTextColor = 'text-red-600 dark:text-red-400';
  } else if (percent >= 80) {
    barColor = 'bg-yellow-500';
    statusTextColor = 'text-yellow-700 dark:text-yellow-400';
  }

  function handleOpenEdit() {
    setInputValue(budget > 0 ? String(budget) : '');
    setError('');
    setIsEditing(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const numericBudget = Number(inputValue);

    if (!inputValue || isNaN(numericBudget) || numericBudget < 0) {
      setError('Enter a valid amount (0 to remove budget).');
      return;
    }

    onSaveBudget(numericBudget);
    setError('');
    setIsEditing(false);
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mt-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Monthly Budget ({selectedMonthLabel})
          </h2>
          {budget > 0 && !isEditing && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Spent {formatMoney(totalExpense)} of {formatMoney(budget)} ({percent}%)
            </p>
          )}
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenEdit}
            className="self-start sm:self-auto text-xs text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-2.5 py-1 rounded cursor-pointer"
          >
            {budget > 0 ? 'Edit Budget' : 'Set Budget'}
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="number"
              step="any"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g. 15000 (0 to clear)"
              className="flex-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                className="border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-xs px-3 py-1.5 rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        </form>
      ) : budget === 0 ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          No budget set yet. Set a limit to track if you are overspending.
        </p>
      ) : (
        <div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className={`${barColor} h-2.5 rounded-full progress-fill`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <p className={`text-xs font-medium mt-2 ${statusTextColor}`}>
            {remaining < 0
              ? `Budget crossed by ${formatMoney(Math.abs(remaining))}`
              : percent >= 80
              ? `Warning: only ${formatMoney(remaining)} left in your budget`
              : `${formatMoney(remaining)} remaining`}
          </p>
        </div>
      )}
    </div>
  );
}

export default BudgetCard;
