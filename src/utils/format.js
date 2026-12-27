// simple helper to format numbers in Indian rupee format
export function formatMoney(amount) {
  const absValue = Math.abs(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });
  return amount < 0 ? '-₹' + absValue : '₹' + absValue;
}

// format YYYY-MM-DD safely in local timezone
export function formatDate(dateString) {
  const parsedDate = new Date(dateString + 'T00:00:00');
  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// format YYYY-MM to "Dec 2026"
export function formatMonth(monthString) {
  const parsedDate = new Date(monthString + '-01T00:00:00');
  return parsedDate.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}
