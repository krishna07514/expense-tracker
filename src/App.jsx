import { useState, useEffect, useMemo, useRef } from 'react';
import BalanceSummary from './components/BalanceSummary';
import BudgetCard from './components/BudgetCard';
import InsightsStrip from './components/InsightsStrip';
import AnalyticsCharts from './components/AnalyticsCharts';
import TransactionForm from './components/TransactionForm';
import CategorySummary from './components/CategorySummary';
import SavingsGoalsCard from './components/SavingsGoalsCard';
import RecurringCard from './components/RecurringCard';
import TransactionList from './components/TransactionList';
import {
  DEFAULT_GOALS,
  DEFAULT_RECURRING,
  createDemoTransactions,
  escapeCsvCell,
  formatMonth,
  getTodayDate,
} from './utils/format';

const STORAGE_KEYS = {
  TRANSACTIONS: 'expense_tracker_transactions_v2',
  BUDGET: 'expense_tracker_budget_v2',
  GOALS: 'expense_tracker_goals_v2',
  RECURRING: 'expense_tracker_recurring_v2',
  THEME: 'expense_tracker_theme',
};

function readStorage(key, fallbackFactory) {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) return JSON.parse(saved);
  } catch (err) {
    console.log('Could not read saved data:', err);
  }
  return fallbackFactory();
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [transactions, setTransactions] = useState(() =>
    readStorage(STORAGE_KEYS.TRANSACTIONS, createDemoTransactions)
  );
  const [budget, setBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BUDGET);
      return saved !== null ? Number(saved) : 25000;
    } catch {
      return 25000;
    }
  });
  const [goals, setGoals] = useState(() =>
    readStorage(STORAGE_KEYS.GOALS, () => DEFAULT_GOALS)
  );
  const [recurring, setRecurring] = useState(() =>
    readStorage(STORAGE_KEYS.RECURRING, () => DEFAULT_RECURRING)
  );

  const [selectedMonth, setSelectedMonth] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPayment, setFilterPayment] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [editingItem, setEditingItem] = useState(null);
  const [toast, setToast] = useState(null); // { message, actionLabel?, onAction? }

  const importInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch {}
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(budget));
    } catch {}
  }, [budget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    } catch {}
  }, [goals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurring));
    } catch {}
  }, [recurring]);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.actionLabel ? 5500 : 2600;
    const timer = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(message, actionLabel = null, onAction = null) {
    setToast({ message, actionLabel, onAction });
  }

  // Unique months sorted newest first
  const availableMonths = useMemo(() => {
    const set = new Set();
    transactions.forEach((t) => {
      if (t.date) set.add(t.date.slice(0, 7));
    });
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const monthTransactions = useMemo(() => {
    if (selectedMonth === 'all') return transactions;
    return transactions.filter((item) => item.date.slice(0, 7) === selectedMonth);
  }, [transactions, selectedMonth]);

  const selectedMonthLabel =
    selectedMonth === 'all' ? 'All Months' : formatMonth(selectedMonth);

  const { incomeList, expenseList, totalIncome, totalExpense, balance } = useMemo(() => {
    const inc = monthTransactions.filter((item) => item.type === 'income');
    const exp = monthTransactions.filter((item) => item.type === 'expense');
    const tInc = inc.reduce((sum, item) => sum + item.amount, 0);
    const tExp = exp.reduce((sum, item) => sum + item.amount, 0);
    return {
      incomeList: inc,
      expenseList: exp,
      totalIncome: tInc,
      totalExpense: tExp,
      balance: tInc - tExp,
    };
  }, [monthTransactions]);

  const usedCategories = useMemo(() => {
    const set = new Set();
    monthTransactions.forEach((t) => set.add(t.category));
    return [...set].sort();
  }, [monthTransactions]);

  const sortedTransactions = useMemo(() => {
    const query = searchText.toLowerCase().trim();
    const filtered = monthTransactions.filter((item) => {
      const matchesType = filterType === 'all' || item.type === filterType;
      const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
      const matchesPayment =
        filterPayment === 'All' || (item.paymentMethod || 'UPI') === filterPayment;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.paymentMethod || '').toLowerCase().includes(query) ||
        (item.note || '').toLowerCase().includes(query);

      return matchesType && matchesCategory && matchesPayment && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') return a.date.localeCompare(b.date) || a.id - b.id;
      if (sortBy === 'high') return b.amount - a.amount;
      if (sortBy === 'low') return a.amount - b.amount;
      return b.date.localeCompare(a.date) || b.id - a.id;
    });
  }, [monthTransactions, filterType, filterCategory, filterPayment, searchText, sortBy]);

  const hasActiveFilters =
    searchText.trim() !== '' ||
    filterType !== 'all' ||
    filterCategory !== 'All' ||
    filterPayment !== 'All' ||
    selectedMonth !== 'all' ||
    sortBy !== 'newest';

  function resetMissingFilters(updatedList) {
    if (
      selectedMonth !== 'all' &&
      !updatedList.some((item) => item.date.slice(0, 7) === selectedMonth)
    ) {
      setSelectedMonth('all');
    }
    if (filterCategory !== 'All' && !updatedList.some((item) => item.category === filterCategory)) {
      setFilterCategory('All');
    }
  }

  function handleMonthChange(newMonth) {
    setSelectedMonth(newMonth);
    const itemsInMonth =
      newMonth === 'all'
        ? transactions
        : transactions.filter((item) => item.date.slice(0, 7) === newMonth);
    if (filterCategory !== 'All' && !itemsInMonth.some((item) => item.category === filterCategory)) {
      setFilterCategory('All');
    }
  }

  function handleSelectCategoryFromChart(category) {
    if (category === 'All') {
      setFilterCategory('All');
      setFilterType('all');
      return;
    }
    setFilterType('expense');
    setFilterCategory(category);
  }

  function handleAddTransaction(newTransaction) {
    setTransactions((prev) => [newTransaction, ...prev]);
    showToast(newTransaction.type === 'income' ? 'Income added!' : 'Expense added!');
  }

  function handleStartEdit(item) {
    setEditingItem(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleUpdateTransaction(updatedTransaction) {
    const updatedList = transactions.map((item) =>
      item.id === updatedTransaction.id ? updatedTransaction : item
    );
    setTransactions(updatedList);
    setEditingItem(null);
    resetMissingFilters(updatedList);
    showToast('Transaction updated!');
  }

  function handleDeleteTransaction(id) {
    const index = transactions.findIndex((item) => item.id === id);
    if (index === -1) return;
    const removed = transactions[index];
    const updated = transactions.filter((item) => item.id !== id);
    setTransactions(updated);
    if (editingItem && editingItem.id === id) setEditingItem(null);
    resetMissingFilters(updated);

    showToast(`Deleted "${removed.title}"`, 'Undo', () => {
      setTransactions((prev) => {
        const copy = [...prev];
        copy.splice(Math.min(index, copy.length), 0, removed);
        return copy;
      });
    });
  }

  function handleSaveBudget(newBudget) {
    setBudget(newBudget);
    showToast(newBudget === 0 ? 'Budget removed.' : 'Monthly budget updated!');
  }

  function handleResetFilters() {
    setSearchText('');
    setFilterType('all');
    setFilterCategory('All');
    setFilterPayment('All');
    setSelectedMonth('all');
    setSortBy('newest');
  }

  function handleClearAll() {
    if (transactions.length === 0) return;
    const snapshot = [...transactions];
    setTransactions([]);
    setEditingItem(null);
    handleResetFilters();
    showToast('All transactions cleared.', 'Undo', () => {
      setTransactions(snapshot);
    });
  }

  function handleLoadDemoData() {
    setTransactions(createDemoTransactions());
    setGoals(DEFAULT_GOALS);
    setRecurring(DEFAULT_RECURRING);
    setBudget(25000);
    handleResetFilters();
    showToast('Demo data loaded!');
  }

  // Recurring templates
  function handleLogRecurring(template) {
    const newTx = {
      id: Date.now(),
      title: template.title,
      amount: template.amount,
      type: template.type,
      category: template.category,
      paymentMethod: template.paymentMethod || 'UPI',
      date: getTodayDate(),
      note: 'Logged from recurring template',
    };
    setTransactions((prev) => [newTx, ...prev]);
    showToast(`Logged ${template.title}!`);
  }

  function handleAddRecurring(template) {
    setRecurring((prev) => [...prev, template]);
    showToast('Template added!');
  }

  function handleDeleteRecurring(id) {
    setRecurring((prev) => prev.filter((r) => r.id !== id));
    showToast('Template removed.');
  }

  // Savings goals
  function handleAddGoal(goal) {
    setGoals((prev) => [goal, ...prev]);
    showToast('Savings goal created!');
  }

  function handleContributeGoal(id, amount) {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g))
    );
    showToast(`Added ₹${amount} to goal!`);
  }

  function handleDeleteGoal(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    showToast('Goal removed.');
  }

  // CSV export (UTF-8 BOM for Excel + RFC 4180 escaping)
  function handleExportCsv() {
    const header = ['Date', 'Description', 'Category', 'Payment Method', 'Type', 'Amount', 'Note'];
    const rows = sortedTransactions.map((item) => [
      item.date,
      escapeCsvCell(item.title),
      escapeCsvCell(item.category),
      escapeCsvCell(item.paymentMethod || 'UPI'),
      item.type,
      item.amount,
      escapeCsvCell(item.note || ''),
    ]);

    const csvLines = [header.join(','), ...rows.map((row) => row.join(','))];
    const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-expenses-${getTodayDate()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported!');
  }

  // JSON Backup & Restore
  function handleExportJson() {
    const payload = {
      app: 'SpendWise Expense Tracker',
      version: 2,
      exportedAt: new Date().toISOString(),
      budget,
      transactions,
      goals,
      recurring,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-backup-${getTodayDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup saved!');
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.transactions)) {
          setTransactions(parsed.transactions);
        } else if (Array.isArray(parsed)) {
          setTransactions(parsed);
        } else {
          showToast('Invalid JSON backup file.');
          return;
        }
        if (typeof parsed.budget === 'number') setBudget(parsed.budget);
        if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
        if (Array.isArray(parsed.recurring)) setRecurring(parsed.recurring);
        handleResetFilters();
        showToast('Backup restored successfully!');
      } catch {
        showToast('Could not read JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="min-h-screen py-6 sm:py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Toast notification with optional Undo */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium px-4 py-2.5 rounded-xl shadow-xl">
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction();
                  setToast(null);
                }}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-500 text-white hover:bg-blue-400 cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        )}

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
              ₹
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                SpendWise — Expense Tracker
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Track income, expenses, budgets, analytics &amp; savings goals locally
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Backup JSON
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Import
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleLoadDemoData}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Demo Data
            </button>
            {transactions.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        {/* Top Summary Cards */}
        <BalanceSummary
          balance={balance}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          incomeCount={incomeList.length}
          expenseCount={expenseList.length}
        />

        {/* Quick Insights Strip */}
        <InsightsStrip transactions={monthTransactions} totalExpense={totalExpense} />

        {/* Monthly Budget Bar */}
        <BudgetCard
          budget={budget}
          onSaveBudget={handleSaveBudget}
          totalExpense={totalExpense}
          selectedMonthLabel={selectedMonthLabel}
        />

        {/* Interactive SVG Analytics Charts */}
        <AnalyticsCharts
          monthTransactions={monthTransactions}
          allTransactions={transactions}
          totalExpense={totalExpense}
          onSelectCategory={handleSelectCategoryFromChart}
        />

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
          <div className="lg:col-span-5 space-y-5">
            <TransactionForm
              onAdd={handleAddTransaction}
              editingItem={editingItem}
              onUpdate={handleUpdateTransaction}
              onCancelEdit={() => setEditingItem(null)}
            />
            <RecurringCard
              recurring={recurring}
              onLogRecurring={handleLogRecurring}
              onAddRecurring={handleAddRecurring}
              onDeleteRecurring={handleDeleteRecurring}
            />
            <SavingsGoalsCard
              goals={goals}
              onAddGoal={handleAddGoal}
              onContribute={handleContributeGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <TransactionList
              transactions={sortedTransactions}
              totalCount={transactions.length}
              onEdit={handleStartEdit}
              onDelete={handleDeleteTransaction}
              editingId={editingItem ? editingItem.id : null}
              searchText={searchText}
              onSearchChange={setSearchText}
              filterType={filterType}
              onFilterTypeChange={setFilterType}
              filterCategory={filterCategory}
              onFilterCategoryChange={setFilterCategory}
              filterPayment={filterPayment}
              onFilterPaymentChange={setFilterPayment}
              categories={usedCategories}
              selectedMonth={selectedMonth}
              onMonthChange={handleMonthChange}
              months={availableMonths}
              sortBy={sortBy}
              onSortChange={setSortBy}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
              onExportCsv={handleExportCsv}
            />
            <CategorySummary
              transactions={monthTransactions}
              totalExpense={totalExpense}
              activeCategory={filterCategory}
              onSelectCategory={handleSelectCategoryFromChart}
            />
          </div>
        </div>

        <footer className="text-center text-xs text-slate-500 dark:text-slate-400 mt-10 pb-2">
          SpendWise — Built with HTML, CSS, Tailwind CSS, JavaScript &amp; React · All data is saved privately in your browser (localStorage).
        </footer>
      </div>
    </div>
  );
}

export default App;
