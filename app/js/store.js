import { sampleState } from './data.js';

const STORAGE_KEY = 'rapi-budget-v1';
export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.transactions) && saved.budgets && Array.isArray(saved.goals)) return saved;
  } catch { /* A damaged local copy starts from the sample figures. */ }
  return structuredClone(sampleState);
}
export let state = loadState();
export function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
export function resetState() { state = structuredClone(sampleState); saveState(); }
export function addTransaction(transaction) { state.transactions.unshift({ ...transaction, id: crypto.randomUUID() }); saveState(); }
export function updateTransaction(id, changes) { state.transactions = state.transactions.map((item) => item.id === id ? { ...item, ...changes } : item); saveState(); }
export function deleteTransaction(id) { state.transactions = state.transactions.filter((item) => item.id !== id); saveState(); }
export function setBudget(category, amount) { state.budgets[category] = amount; saveState(); }
export function addContribution(id, amount) { state.goals = state.goals.map((goal) => goal.id === id ? { ...goal, saved: goal.saved + amount } : goal); saveState(); }
