import { sampleState } from './data.js';

const STORAGE_KEY = 'rapi-budget-v2';
const LEGACY_KEY = 'rapi-budget-v1';
const defaultBills = [
  { id: 'bill-listrik', name: 'Listrik', amount: 425000, category: 'utilities', dueDay: 5 },
  { id: 'bill-internet', name: 'Internet', amount: 350000, category: 'internet', dueDay: 8 },
  { id: 'bill-tv', name: 'TV kabel', amount: 180000, category: 'household', dueDay: 12 },
  { id: 'bill-sekolah', name: 'Sekolah', amount: 1250000, category: 'school', dueDay: 5 },
  { id: 'bill-iuran', name: 'Iuran lingkungan', amount: 150000, category: 'household', dueDay: 10 },
];
function migrate(saved) {
  if (!saved || !Array.isArray(saved.transactions) || !saved.budgets || !Array.isArray(saved.goals)) return null;
  return { ...saved, recurringBills: Array.isArray(saved.recurringBills) ? saved.recurringBills : structuredClone(defaultBills), processedBillMonths: Array.isArray(saved.processedBillMonths) ? saved.processedBillMonths : [] };
}
export function loadState() {
  try {
    const saved = migrate(JSON.parse(localStorage.getItem(STORAGE_KEY)) || JSON.parse(localStorage.getItem(LEGACY_KEY)));
    if (saved) return saved;
  } catch { /* A damaged local copy starts from the sample figures. */ }
  return structuredClone(sampleState);
}
export let state = loadState();
export function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
export function resetState() { state = { ...structuredClone(sampleState), recurringBills: structuredClone(defaultBills), processedBillMonths: [] }; saveState(); }
if (!state.recurringBills) state.recurringBills = structuredClone(defaultBills);
if (!state.processedBillMonths) state.processedBillMonths = [];
export function processRecurringBills(now = new Date()) {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  if (now.getDate() < 1 || state.processedBillMonths.includes(month)) return;
  const existing = new Set(state.transactions.filter((item) => item.recurringMonth === month).map((item) => item.recurringBillId));
  for (const bill of state.recurringBills) if (!existing.has(bill.id)) state.transactions.unshift({ id: `bill-${month}-${bill.id}`, type: 'expense', title: `Tagihan ${bill.name}`, note: 'Tagihan rutin bulanan', amount: Number(bill.amount), date: `${month}-01`, category: bill.category, recurringBillId: bill.id, recurringMonth: month });
  state.processedBillMonths.push(month);
  saveState();
}
export function saveRecurringBills(bills) { state.recurringBills = bills; saveState(); }
export function addTransaction(transaction) { state.transactions.unshift({ ...transaction, id: crypto.randomUUID() }); saveState(); }
export function updateTransaction(id, changes) { state.transactions = state.transactions.map((item) => item.id === id ? { ...item, ...changes } : item); saveState(); }
export function deleteTransaction(id) { state.transactions = state.transactions.filter((item) => item.id !== id); saveState(); }
export function setBudget(category, amount) { state.budgets[category] = amount; saveState(); }
export function addContribution(id, amount) { state.goals = state.goals.map((goal) => goal.id === id ? { ...goal, saved: goal.saved + amount } : goal); saveState(); }
