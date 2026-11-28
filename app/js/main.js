import { state, addTransaction, updateTransaction, deleteTransaction, resetState, setBudget, addContribution, processRecurringBills, saveRecurringBills, saveState } from './store.js';
import { dashboard } from './dashboard.js';
import { transactionsPage, transactionModal } from './transactions.js';
import { budgetsPage } from './budgets.js';
import { reportsPage } from './reports.js';
import { insightsPage } from './insights.js';
import { billsPage } from './bills.js';
import { exportCSV } from './csv.js';

processRecurringBills();

const app = document.querySelector('#app');
let activeMonth = '2026-11';
const currentMonth = () => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
activeMonth = currentMonth();
let categoryFilter = 'all';
let editingId = null;

function route() { return location.hash.match(/^#\/([^?/]*)/)?.[1] || 'dashboard'; }
function render() {
  window.__shotReady = false;
  const page = route();
  document.querySelectorAll('[data-nav]').forEach((link) => link.classList.toggle('active', link.dataset.nav === page));
  document.querySelector('#sidebar-month').textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(`${activeMonth}-01T12:00:00`));
  if (page === 'transactions') app.innerHTML = transactionsPage(state, activeMonth, categoryFilter, editingId ? state.transactions.find((item) => item.id === editingId) : undefined);
  else if (page === 'budgets') app.innerHTML = budgetsPage(state, activeMonth);
  else if (page === 'reports') app.innerHTML = reportsPage(state);
  else if (page === 'insights') app.innerHTML = insightsPage(state);
  else if (page === 'bills') app.innerHTML = billsPage(state);
  else app.innerHTML = dashboard(state, activeMonth);
  document.title = `${({ dashboard: 'Ringkasan', transactions: 'Transaksi', budgets: 'Anggaran', reports: 'Laporan', insights: 'Insight', bills: 'Tagihan' })[page] || 'Ringkasan'} | Rapi`;
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => { button.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'); button.textContent = document.documentElement.dataset.theme === 'dark' ? '☼' : '☾'; });
  if (page === 'transactions' && new URLSearchParams(location.hash.split('?')[1] || '').has('new')) openNew();
  window.__shotReady = true;
}
function openNew() { editingId = null; app.querySelector('.modal-backdrop')?.remove(); app.insertAdjacentHTML('beforeend', transactionModal(null)); }
window.addEventListener('hashchange', () => { editingId = null; render(); app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 }); });
setInterval(() => { const count = state.processedBillMonths.length; processRecurringBills(); if (state.processedBillMonths.length !== count) render(); }, 30000);
app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-new], [data-edit], [data-close], [data-delete], [data-budget], [data-contribute], [data-goal-add], [data-reset], [data-theme-toggle], [data-bill-delete], [data-export-csv], [data-bill-edit]');
  if (!target) return;
  if (target.hasAttribute('data-export-csv')) { exportCSV(state.transactions); return; }
  if (target.hasAttribute('data-bill-edit')) { const bill = state.recurringBills.find((item) => item.id === target.dataset.billEdit); const form = app.querySelector('#bill-form'); for (const key of ['id', 'name', 'amount', 'dueDay', 'category']) form.elements[key].value = bill[key]; form.querySelector('button[type=submit]').textContent = 'Simpan perubahan'; form.elements.name.focus(); return; }
  if (target.hasAttribute('data-theme-toggle')) { const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = theme; localStorage.setItem('rapi-theme', theme); render(); return; }
  if (target.hasAttribute('data-bill-delete')) { saveRecurringBills(state.recurringBills.filter((bill) => bill.id !== target.dataset.billDelete)); render(); }
  if (target.hasAttribute('data-new')) openNew();
  if (target.hasAttribute('data-edit')) { editingId = target.dataset.edit; app.querySelector('.modal-backdrop')?.remove(); app.insertAdjacentHTML('beforeend', transactionModal(state.transactions.find((item) => item.id === editingId))); }
  if (target.hasAttribute('data-close')) { if (target.classList.contains('modal-backdrop') || target.closest('.modal')) { if (target.classList.contains('modal-backdrop') || target.closest('[data-close]')) { target.closest('.modal-backdrop')?.remove(); } } }
  if (target.hasAttribute('data-delete')) { deleteTransaction(target.dataset.delete); editingId = null; render(); }
  if (target.hasAttribute('data-reset')) { resetState(); activeMonth = currentMonth(); categoryFilter = 'all'; render(); }
  if (target.hasAttribute('data-budget')) { const input = app.querySelector(`[data-budget-input="${target.dataset.budget}"]`); input.hidden = !input.hidden; if (!input.hidden) { input.focus(); input.select(); } }
  if (target.hasAttribute('data-contribute')) { const amount = Number(prompt('Berapa yang ingin ditambahkan ke tabungan? (Rp)')); if (amount > 0) { addContribution(target.dataset.contribute, amount); render(); } }
  if (target.hasAttribute('data-goal-add')) { const name = prompt('Nama tujuan tabungan baru:'); if (name?.trim()) { const targetAmount = Number(prompt('Target tabungan (Rp):')); if (targetAmount > 0) { state.goals.push({ id: crypto.randomUUID(), name: name.trim(), target: targetAmount, saved: 0, icon: '✨' }); saveState(); render(); } } }
});
app.addEventListener('change', (event) => {
  if (event.target.id === 'month-filter') { activeMonth = event.target.value; render(); }
  if (event.target.id === 'category-filter') { categoryFilter = event.target.value; render(); }
  if (event.target.matches('[data-budget-input]')) { const input = event.target; const amount = Number(input.value); if (amount >= 0) { setBudget(input.dataset.budgetInput, amount); render(); } }
});
app.addEventListener('keydown', (event) => { if (event.target.matches('[data-budget-input]') && event.key === 'Enter') event.target.blur(); });
app.addEventListener('submit', (event) => {
  if (event.target.getAttribute('id') === 'bill-form') {
    event.preventDefault(); const form = new FormData(event.target), name = String(form.get('name')).trim(), amount = Number(form.get('amount')), dueDay = Number(form.get('dueDay'));
    if (!name || amount <= 0 || dueDay < 1 || dueDay > 31) return;
    const id = form.get('id') || crypto.randomUUID(); saveRecurringBills([...state.recurringBills.filter((bill) => bill.id !== id), { id, name, amount, dueDay, category: form.get('category') }]); render(); return;
  }
  if (event.target.getAttribute('id') !== 'transaction-form') return;
  event.preventDefault(); const form = new FormData(event.target), id = form.get('id');
  const type = form.get('type'); const transaction = { type, title: form.get('title').trim(), amount: Number(form.get('amount')), date: form.get('date'), note: form.get('note').trim(), category: type === 'income' ? 'income' : form.get('category') };
  if (!transaction.title || transaction.amount <= 0 || !transaction.date) return;
  if (id) updateTransaction(id, transaction); else addTransaction(transaction);
  editingId = null; render();
});
const savedTheme = localStorage.getItem('rapi-theme');
document.documentElement.dataset.theme = savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
window.addEventListener('storage', () => { location.reload(); });
window.addEventListener('keydown', (event) => { if (event.key === 'Escape') app.querySelector('.modal-backdrop')?.remove(); });
render();
