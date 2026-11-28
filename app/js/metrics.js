export function totals(transactions) { return transactions.reduce((sum, item) => { sum[item.type] += item.amount; return sum; }, { income: 0, expense: 0 }); }
export function expensesByCategory(transactions) { return transactions.filter((item) => item.type === 'expense').reduce((map, item) => { map[item.category] = (map[item.category] || 0) + item.amount; return map; }, {}); }
export function monthlyTransactions(transactions, month) { return transactions.filter((item) => item.date.startsWith(month)); }
export function latestMonths(transactions) { return [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort().slice(-3); }
