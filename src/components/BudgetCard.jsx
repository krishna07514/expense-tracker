import { useState } from 'react';
import { formatMoney } from '../utils/format';

function BudgetCard({ budget, onSaveBudget, totalExpense, selectedMonthLabel }) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(budget > 0 ? String(budget) : '');
  const [error, setError] = useState('');

  const percent = budget > 0 ? Math.round((totalExpense / budget) * 100) : 0;
  const barWidth = Math.min(percent, 100);
  const remaining = budget - totalExpense;

  let barColor = 'bg-emerald-500';
  let statusTextColor = 'text-emerald-700 dark:text-emerald-400';
  if (percent >= 100) {
    barColor = 'bg-rose-500';
    statusTextColor = 'text-rose-600 dark:text-rose-400';
  } else if (percent >= 80) {
    barColor = 'bg-amber-500';
    statusTextColor = 'text-amber-700 dark:text-amber-400';
  }

  function handleOpenEdit() {
    setInputValue(budget > 0 ? String(budget) : '');
    setError('');
    setIsEditing(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const numericBudget = Number(inputValue);
    if (inputValue === '' || isNaN(numericBudget) || numericBudget < 0) {
      setError('Enter a valid amount (0 to remove budget).');
      return;
    }
    onSaveBudget(numericBudget);
    setError('');
    setIsEditing(false);
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 mt-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Monthly Budget ({selectedMonthLabel})
          </h2>
          {budget > 0 && !isEditing && (
            <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Spent <strong className="text-slate-800 dark:text-slate-200">{formatMoney(totalExpense)}</strong> of{' '}
              <strong className="text-slate-800 dark:text-slate-200">{formatMoney(budget)}</strong> ({percent}%)
            </p>
          )}
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenEdit}
            className="self-start sm:self-auto text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-3 py-1 rounded-lg cursor-pointer"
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
              placeholder="e.g. 20000 (0 to clear)"
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                className="border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
        </form>
      ) : budget === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No budget set yet. Set a limit to get alerts before overspending.
        </p>
      ) : (
        <div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className={`${barColor} h-2.5 rounded-full progress-fill`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <p className={`tabular-nums text-xs font-semibold mt-2 ${statusTextColor}`}>
            {remaining < 0
              ? `Budget crossed by ${formatMoney(Math.abs(remaining))}`
              : percent >= 80
              ? `Heads up: only ${formatMoney(remaining)} left in your budget`
              : `${formatMoney(remaining)} remaining`}
          </p>
        </div>
      )}
    </div>
  );
}

export default BudgetCard;
