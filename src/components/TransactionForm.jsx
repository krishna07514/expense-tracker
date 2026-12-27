import { useState, useEffect } from 'react';

const expenseCategories = [
  'Food',
  'Rent',
  'Travel',
  'Bills',
  'Shopping',
  'Health',
  'Other',
];

const incomeCategories = ['Salary', 'Freelance', 'Bonus', 'Gift', 'Other'];
const quickAmounts = [100, 500, 1000];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function TransactionForm({ onAdd, editingItem, onUpdate, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(getTodayDate());
  const [error, setError] = useState('');

  // fill the form when user clicks Edit on a transaction
  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setAmount(String(editingItem.amount));
      setType(editingItem.type);
      setCategory(editingItem.category);
      setDate(editingItem.date);
      setError('');
    } else {
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory(expenseCategories[0]);
      setDate(getTodayDate());
      setError('');
    }
  }, [editingItem]);

  const categoryList =
    type === 'income' ? incomeCategories : expenseCategories;

  function handleTypeChange(newType) {
    setType(newType);
    // reset category so it matches the selected type
    if (newType === 'income') {
      setCategory(incomeCategories[0]);
    } else {
      setCategory(expenseCategories[0]);
    }
  }

  function handleQuickAdd(value) {
    const current = Number(amount) || 0;
    setAmount(String(current + value));
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (title.trim() === '') {
      setError('Please enter a description.');
      return;
    }

    const numericAmount = Number(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!date) {
      setError('Please select a date.');
      return;
    }

    if (editingItem) {
      const updatedTransaction = {
        id: editingItem.id,
        title: title.trim(),
        amount: numericAmount,
        type: type,
        category: category,
        date: date,
      };
      onUpdate(updatedTransaction);
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      amount: numericAmount,
      type: type,
      category: category,
      date: date,
    };

    onAdd(newTransaction);

    // clear input fields after adding
    setTitle('');
    setAmount('');
    setError('');
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        {editingItem ? 'Edit Transaction' : 'Add Transaction'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* income / expense buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`py-2 rounded-md text-sm font-medium border cursor-pointer ${
              type === 'expense'
                ? 'bg-red-50 dark:bg-red-950/50 border-red-400 dark:border-red-700 text-red-700 dark:text-red-400'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`py-2 rounded-md text-sm font-medium border cursor-pointer ${
              type === 'income'
                ? 'bg-green-50 dark:bg-green-950/50 border-green-400 dark:border-green-700 text-green-700 dark:text-green-400'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            Income
          </button>
        </div>

        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
          >
            Description
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lunch, Salary, Electricity bill"
            className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label
            htmlFor="amount"
            className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
          >
            Amount (₹)
          </label>
          <input
            id="amount"
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
          <div className="flex gap-2 mt-2">
            {quickAmounts.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAdd(val)}
                className="text-xs px-2.5 py-1 rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
              >
                +₹{val}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
            >
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              {categoryList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
            >
              Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2.5 rounded-md cursor-pointer"
          >
            {editingItem
              ? 'Save Changes'
              : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
          </button>

          {editingItem && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium text-sm rounded-md cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default TransactionForm;
