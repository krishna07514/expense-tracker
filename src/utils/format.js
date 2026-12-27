export const EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Travel',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Education',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Bonus',
  'Investments',
  'Gift',
  'Other',
];

export const PAYMENT_METHODS = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Cash',
  'Bank Transfer',
];

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Rent: '#6366f1',
  Travel: '#0ea5e9',
  Bills: '#eab308',
  Shopping: '#ec4899',
  Health: '#10b981',
  Entertainment: '#8b5cf6',
  Education: '#14b8a6',
  Salary: '#22c55e',
  Freelance: '#3b82f6',
  Bonus: '#a855f7',
  Investments: '#06b6d4',
  Gift: '#f43f5e',
  Other: '#64748b',
};

export function formatMoney(amount) {
  const num = Number(amount) || 0;
  const absValue = Math.abs(num).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });
  return num < 0 ? '-₹' + absValue : '₹' + absValue;
}

export function formatCompactMoney(amount) {
  const num = Number(amount) || 0;
  if (Math.abs(num) >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (Math.abs(num) >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  return `₹${Math.round(num)}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const parsedDate = new Date(dateString + 'T00:00:00');
  if (Number.isNaN(parsedDate.getTime())) return dateString;
  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonth(monthString) {
  if (!monthString) return '';
  const parsedDate = new Date(monthString + '-01T00:00:00');
  if (Number.isNaN(parsedDate.getTime())) return monthString;
  return parsedDate.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetMonthDate(monthsAgo, day) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const dt = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${dt}`;
}

export function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function createDemoTransactions() {
  return [
    {
      id: 101,
      title: 'Monthly Salary',
      amount: 45000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: offsetMonthDate(0, 1),
      note: 'December payroll credited',
    },
    {
      id: 102,
      title: 'Room Rent',
      amount: 9500,
      type: 'expense',
      category: 'Rent',
      paymentMethod: 'UPI',
      date: offsetMonthDate(0, 3),
      note: 'Apartment monthly rent',
    },
    {
      id: 103,
      title: 'Grocery Shopping',
      amount: 2850,
      type: 'expense',
      category: 'Food',
      paymentMethod: 'UPI',
      date: offsetMonthDate(0, 7),
      note: 'Vegetables, fruits & essentials',
    },
    {
      id: 104,
      title: 'Freelance UI Project',
      amount: 12000,
      type: 'income',
      category: 'Freelance',
      paymentMethod: 'Bank Transfer',
      date: offsetMonthDate(0, 10),
      note: 'Landing page redesign milestone',
    },
    {
      id: 105,
      title: 'Electricity & Wi-Fi Bills',
      amount: 1899,
      type: 'expense',
      category: 'Bills',
      paymentMethod: 'Credit Card',
      date: offsetMonthDate(0, 12),
      note: 'Fiber broadband + power bill',
    },
    {
      id: 106,
      title: 'Metro Card Recharge',
      amount: 800,
      type: 'expense',
      category: 'Travel',
      paymentMethod: 'UPI',
      date: offsetMonthDate(0, 15),
      note: '',
    },
    {
      id: 107,
      title: 'React Course Bundle',
      amount: 1499,
      type: 'expense',
      category: 'Education',
      paymentMethod: 'Debit Card',
      date: offsetMonthDate(0, 18),
      note: 'Frontend mastery & interview prep',
    },
    {
      id: 108,
      title: 'Dinner with Friends',
      amount: 1250,
      type: 'expense',
      category: 'Food',
      paymentMethod: 'Cash',
      date: offsetMonthDate(0, 21),
      note: 'Weekend outing',
    },
    // Previous month
    {
      id: 201,
      title: 'Monthly Salary',
      amount: 45000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: offsetMonthDate(1, 1),
      note: '',
    },
    {
      id: 202,
      title: 'Room Rent',
      amount: 9500,
      type: 'expense',
      category: 'Rent',
      paymentMethod: 'UPI',
      date: offsetMonthDate(1, 4),
      note: '',
    },
    {
      id: 203,
      title: 'Winter Jacket',
      amount: 3200,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      date: offsetMonthDate(1, 11),
      note: '',
    },
    {
      id: 204,
      title: 'Pharmacy & Checkup',
      amount: 950,
      type: 'expense',
      category: 'Health',
      paymentMethod: 'UPI',
      date: offsetMonthDate(1, 19),
      note: '',
    },
    // Two months ago
    {
      id: 301,
      title: 'Monthly Salary',
      amount: 42000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: offsetMonthDate(2, 1),
      note: '',
    },
    {
      id: 302,
      title: 'Room Rent',
      amount: 9500,
      type: 'expense',
      category: 'Rent',
      paymentMethod: 'UPI',
      date: offsetMonthDate(2, 4),
      note: '',
    },
    {
      id: 303,
      title: 'Movie & Snacks',
      amount: 760,
      type: 'expense',
      category: 'Entertainment',
      paymentMethod: 'UPI',
      date: offsetMonthDate(2, 16),
      note: '',
    },
    {
      id: 304,
      title: 'Groceries & Tiffin',
      amount: 4100,
      type: 'expense',
      category: 'Food',
      paymentMethod: 'Cash',
      date: offsetMonthDate(2, 22),
      note: '',
    },
  ];
}

export const DEFAULT_RECURRING = [
  {
    id: 'rec-1',
    title: 'Monthly Salary',
    amount: 45000,
    type: 'income',
    category: 'Salary',
    paymentMethod: 'Bank Transfer',
  },
  {
    id: 'rec-2',
    title: 'Room Rent',
    amount: 9500,
    type: 'expense',
    category: 'Rent',
    paymentMethod: 'UPI',
  },
  {
    id: 'rec-3',
    title: 'Wi-Fi Broadband',
    amount: 799,
    type: 'expense',
    category: 'Bills',
    paymentMethod: 'UPI',
  },
  {
    id: 'rec-4',
    title: 'Metro Recharge',
    amount: 800,
    type: 'expense',
    category: 'Travel',
    paymentMethod: 'UPI',
  },
];

export const DEFAULT_GOALS = [
  {
    id: 'goal-1',
    title: 'Emergency Fund',
    target: 50000,
    saved: 24500,
  },
  {
    id: 'goal-2',
    title: 'New Laptop Upgrade',
    target: 65000,
    saved: 18000,
  },
];
