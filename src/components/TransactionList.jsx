import { formatMoney, formatDate, formatMonth } from '../utils/format';

function TransactionList({
  transactions,
  totalCount,
  onEdit,
  onDelete,
  editingId,
  searchText,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  filterCategory,
  onFilterCategoryChange,
  categories,
  selectedMonth,
  onMonthChange,
  months,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
  onExportCsv,
}) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Transaction History
          </h2>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            ({transactions.length} shown)
          </span>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          disabled={transactions.length === 0}
          className="text-xs text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-700 px-2.5 py-1 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export CSV
        </button>
      </div>

      {/* search and filters */}
      <div className="space-y-3 mb-5">
        <input
          type="text"
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by description or category..."
          className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {['all', 'income', 'expense'].map((typeOption) => (
              <button
                key={typeOption}
                type="button"
                onClick={() => onFilterTypeChange(typeOption)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border capitalize cursor-pointer ${
                  filterType === typeOption
                    ? 'bg-gray-900 dark:bg-blue-600 text-white border-gray-900 dark:border-blue-600'
                    : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {typeOption}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Months</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(e) => onFilterCategoryChange(e.target.value)}
            className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="high">Sort: Highest Amount</option>
            <option value="low">Sort: Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* scrollable list of transactions */}
      {transactions.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-gray-200 dark:border-gray-700 rounded-md">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalCount === 0
              ? 'No transactions yet. Add your first one using the form.'
              : 'No transactions match your search or filter.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[480px] overflow-y-auto pr-1">
          {transactions.map((item) => (
            <li
              key={item.id}
              className={`py-3 flex items-center justify-between gap-3 ${
                editingId === item.id
                  ? 'bg-blue-50 dark:bg-blue-950/40 px-2 rounded'
                  : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                    {item.category}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(item.date)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-sm font-semibold ${
                    item.type === 'income'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {item.type === 'income' ? '+' : '-'}
                  {formatMoney(item.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="text-xs text-gray-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TransactionList;
