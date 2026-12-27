import { useState } from 'react';
import { formatMoney } from '../utils/format';

function SavingsGoalsCard({ goals, onAddGoal, onContribute, onDeleteGoal }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    const targetNum = Number(target);
    const savedNum = Number(saved) || 0;
    if (!title.trim() || !targetNum || targetNum <= 0) return;

    onAddGoal({
      id: 'goal-' + Date.now(),
      title: title.trim(),
      target: targetNum,
      saved: Math.max(0, savedNum),
    });
    setTitle('');
    setTarget('');
    setSaved('');
    setShowForm(false);
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Savings Goals
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track milestones &amp; boost savings
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-2.5 py-1 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
        >
          {showForm ? 'Close' : '+ New Goal'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal name (e.g. Goa Trip, Laptop)"
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Target (₹)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              min="0"
              value={saved}
              onChange={(e) => setSaved(e.target.value)}
              placeholder="Already saved (₹)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1.5 rounded-lg cursor-pointer"
          >
            Save Goal
          </button>
        </form>
      )}

      {goals.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">
          No savings goals yet. Create one to start tracking!
        </p>
      ) : (
        <div className="space-y-3.5">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
            const done = goal.saved >= goal.target;
            return (
              <div
                key={goal.id}
                className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {goal.title}
                      {done && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                          Reached!
                        </span>
                      )}
                    </p>
                    <p className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {formatMoney(goal.saved)} of {formatMoney(goal.target)} ({pct}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
                    aria-label={`Delete ${goal.title}`}
                  >
                    Remove
                  </button>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full progress-fill ${
                      done ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex gap-1.5 mt-2.5">
                  {[500, 1000, 2500].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onContribute(goal.id, amt)}
                      className="text-[10px] font-semibold px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 cursor-pointer"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavingsGoalsCard;
