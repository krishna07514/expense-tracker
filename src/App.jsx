import { useState, useEffect } from 'react';
import AuthPage from './components/AuthPage';
import BalanceSummary from './components/BalanceSummary';
import BudgetCard from './components/BudgetCard';
import TransactionForm from './components/TransactionForm';
import CategorySummary from './components/CategorySummary';
import TransactionList from './components/TransactionList';
import { formatMonth } from './utils/format';

const CURRENT_USER_KEY = 'expense_tracker_current_user';
const THEME_KEY = 'expense_tracker_theme';

// starter entries shown only on first login of a new account
const starterTransactions = [
  {
    id: 1,
    title: 'Monthly Salary',
    amount: 35000,
    type: 'income',
    category: 'Salary',
    date: '2026-12-01',
  },
  {
    id: 2,
    title: 'Room Rent',
    amount: 9500,
    type: 'expense',
    category: 'Rent',
    date: '2026-12-05',
  },
  {
    id: 3,
    title: 'Grocery Shopping',
    amount: 2450,
    type: 'expense',
    category: 'Food',
    date: '2026-12-12',
  },
  {
    id: 4,
    title: 'Metro Card Recharge',
    amount: 800,
    type: 'expense',
    category: 'Travel',
    date: '2026-12-20',
  },
];

function ExpenseTracker({ user, onLogout, darkMode, onToggleDarkMode }) {
  // separate localStorage keys for each registered user
  const storageKey = 'personal_expense_tracker_' + user.email;
  const budgetKey = 'personal_expense_budget_' + user.email;

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.log('Could not read saved data:', err);
    }
    return starterTransactions;
  });

  const [budget, setBudget] = useState(() => {
    try {
      const savedBudget = localStorage.getItem(budgetKey);
      if (savedBudget !== null) {
        return Number(savedBudget);
      }
    } catch (err) {
      console.log('Could not read budget:', err);
    }
    return 20000;
  });

  const [selectedMonth, setSelectedMonth] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [editingItem, setEditingItem] = useState(null);
  const [toast, setToast] = useState('');

  // save whenever transactions change
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(transactions));
  }, [storageKey, transactions]);

  // save budget whenever it changes
  useEffect(() => {
    localStorage.setItem(budgetKey, String(budget));
  }, [budgetKey, budget]);

  // auto hide toast message after 2.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  // unique months (YYYY-MM) sorted newest first
  const availableMonths = [];
  for (let i = 0; i < transactions.length; i++) {
    const month = transactions[i].date.slice(0, 7);
    if (!availableMonths.includes(month)) {
      availableMonths.push(month);
    }
  }
  availableMonths.sort((a, b) => b.localeCompare(a));

  // filter by selected month first so all cards stay in sync
  const monthTransactions =
    selectedMonth === 'all'
      ? transactions
      : transactions.filter(
          (item) => item.date.slice(0, 7) === selectedMonth
        );

  const selectedMonthLabel =
    selectedMonth === 'all' ? 'All Months' : formatMonth(selectedMonth);

  // calculate totals and counts for active month
  const incomeList = monthTransactions.filter((item) => item.type === 'income');
  const expenseList = monthTransactions.filter((item) => item.type === 'expense');
  const totalIncome = incomeList.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenseList.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpense;

  // unique categories for dropdown filter
  const usedCategories = [];
  for (let i = 0; i < monthTransactions.length; i++) {
    const cat = monthTransactions[i].category;
    if (!usedCategories.includes(cat)) {
      usedCategories.push(cat);
    }
  }

  // apply search, type, and category filters
  const filteredTransactions = monthTransactions.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesCategory =
      filterCategory === 'All' || item.category === filterCategory;
    const query = searchText.toLowerCase().trim();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesType && matchesCategory && matchesSearch;
  });

  // sort filtered results
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (sortBy === 'oldest') {
      return a.date.localeCompare(b.date) || a.id - b.id;
    }
    if (sortBy === 'high') {
      return b.amount - a.amount;
    }
    if (sortBy === 'low') {
      return a.amount - b.amount;
    }
    // default: newest first
    return b.date.localeCompare(a.date) || b.id - a.id;
  });

  const hasActiveFilters =
    searchText.trim() !== '' ||
    filterType !== 'all' ||
    filterCategory !== 'All' ||
    selectedMonth !== 'all' ||
    sortBy !== 'newest';

  function resetMissingFilters(updatedList) {
    if (
      selectedMonth !== 'all' &&
      !updatedList.some((item) => item.date.slice(0, 7) === selectedMonth)
    ) {
      setSelectedMonth('all');
    }

    if (
      filterCategory !== 'All' &&
      !updatedList.some((item) => item.category === filterCategory)
    ) {
      setFilterCategory('All');
    }
  }

  function handleMonthChange(newMonth) {
    setSelectedMonth(newMonth);
    const itemsInMonth =
      newMonth === 'all'
        ? transactions
        : transactions.filter((item) => item.date.slice(0, 7) === newMonth);

    if (
      filterCategory !== 'All' &&
      !itemsInMonth.some((item) => item.category === filterCategory)
    ) {
      setFilterCategory('All');
    }
  }

  function handleAddTransaction(newTransaction) {
    setTransactions([newTransaction, ...transactions]);
    setToast(
      newTransaction.type === 'income' ? 'Income added!' : 'Expense added!'
    );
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
    setToast('Transaction updated!');
  }

  function handleDeleteTransaction(id) {
    const ok = window.confirm('Delete this transaction?');
    if (!ok) {
      return;
    }

    const updated = transactions.filter((item) => item.id !== id);
    setTransactions(updated);

    if (editingItem && editingItem.id === id) {
      setEditingItem(null);
    }

    resetMissingFilters(updated);
    setToast('Transaction deleted.');
  }

  function handleSaveBudget(newBudget) {
    setBudget(newBudget);
    setToast(newBudget === 0 ? 'Budget removed.' : 'Budget updated!');
  }

  function handleResetFilters() {
    setSearchText('');
    setFilterType('all');
    setFilterCategory('All');
    setSelectedMonth('all');
    setSortBy('newest');
  }

  function handleClearAll() {
    const ok = window.confirm('Delete all transactions? This cannot be undone.');
    if (ok) {
      setTransactions([]);
      setEditingItem(null);
      handleResetFilters();
      setToast('All transactions cleared.');
    }
  }

  // download visible transactions as a simple CSV file
  function handleExportCsv() {
    const header = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = sortedTransactions.map((item) => [
      item.date,
      `"${item.title.replace(/"/g, '""')}"`,
      item.category,
      item.type,
      item.amount,
    ]);

    const csvLines = [header.join(','), ...rows.map((row) => row.join(','))];
    const blob = new Blob([csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expenses.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast('CSV downloaded!');
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* simple toast notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-4 py-2 rounded-md shadow">
            {toast}
          </div>
        )}

        {/* top header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Personal Expense Tracker
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Welcome,{' '}
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {user.name}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 px-3 py-1.5 rounded-md cursor-pointer"
            >
              {darkMode ? 'Light' : 'Dark'}
            </button>
            {transactions.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 bg-white dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-950/40 px-3 py-1.5 rounded-md cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 px-3 py-1.5 rounded-md cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        {/* balance, income, expense cards */}
        <BalanceSummary
          balance={balance}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          incomeCount={incomeList.length}
          expenseCount={expenseList.length}
        />

        {/* monthly budget tracker */}
        <BudgetCard
          budget={budget}
          onSaveBudget={handleSaveBudget}
          totalExpense={totalExpense}
          selectedMonthLabel={selectedMonthLabel}
        />

        {/* main two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          <div className="lg:col-span-5 space-y-6">
            <TransactionForm
              onAdd={handleAddTransaction}
              editingItem={editingItem}
              onUpdate={handleUpdateTransaction}
              onCancelEdit={() => setEditingItem(null)}
            />
            <CategorySummary
              transactions={monthTransactions}
              totalExpense={totalExpense}
            />
          </div>

          <div className="lg:col-span-7">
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
          </div>
        </div>

        <footer className="text-center text-xs text-gray-500 dark:text-gray-400 mt-8">
          Signed in as {user.email} • Data saved locally in your browser
          (localStorage).
        </footer>
      </div>
    </div>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(THEME_KEY) === 'dark';
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(CURRENT_USER_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (err) {
      console.log('Could not read current user:', err);
      return null;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  function handleToggleDarkMode() {
    setDarkMode(!darkMode);
  }

  function handleLogin(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
  }

  function handleLogout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    setCurrentUser(null);
  }

  if (!currentUser) {
    return (
      <AuthPage
        onLogin={handleLogin}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />
    );
  }

  // key makes sure fresh state loads whenever a different user logs in
  return (
    <ExpenseTracker
      key={currentUser.email}
      user={currentUser}
      onLogout={handleLogout}
      darkMode={darkMode}
      onToggleDarkMode={handleToggleDarkMode}
    />
  );
}

export default App;
