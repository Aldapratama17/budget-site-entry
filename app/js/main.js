import { state, addTransaction, updateTransaction, deleteTransaction, resetState, setBudget, addContribution } from './store.js';
import { dashboard } from './dashboard.js';
import { transactionsPage, transactionModal } from './transactions.js';
import { budgetsPage } from './budgets.js';
import { reportsPage } from './reports.js';

const app = document.querySelector('#app');
let activeMonth = '2026-11';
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
  else app.innerHTML = dashboard(state, activeMonth);
  document.title = `${({ dashboard: 'Ringkasan', transactions: 'Transaksi', budgets: 'Anggaran', reports: 'Laporan' })[page] || 'Ringkasan'} | Rapi`;
  if (page === 'transactions' && new URLSearchParams(location.hash.split('?')[1] || '').has('new')) openNew();
  window.__shotReady = true;
}
function openNew() { editingId = null; app.querySelector('.modal-backdrop')?.remove(); app.insertAdjacentHTML('beforeend', transactionModal(null)); }
window.addEventListener('hashchange', render);
app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-new], [data-edit], [data-close], [data-delete], [data-budget], [data-contribute], [data-goal-add], [data-reset]');
  if (!target) return;
  if (target.hasAttribute('data-new')) openNew();
  if (target.hasAttribute('data-edit')) { editingId = target.dataset.edit; app.querySelector('.modal-backdrop')?.remove(); app.insertAdjacentHTML('beforeend', transactionModal(state.transactions.find((item) => item.id === editingId))); }
  if (target.hasAttribute('data-close')) { if (target.classList.contains('modal-backdrop') || target.closest('.modal')) { if (target.classList.contains('modal-backdrop') || target.closest('[data-close]')) { target.closest('.modal-backdrop')?.remove(); } } }
  if (target.hasAttribute('data-delete')) { deleteTransaction(target.dataset.delete); editingId = null; render(); }
  if (target.hasAttribute('data-reset')) { resetState(); activeMonth = '2026-11'; categoryFilter = 'all'; render(); }
  if (target.hasAttribute('data-budget')) { const input = app.querySelector(`[data-budget-input="${target.dataset.budget}"]`); input.hidden = !input.hidden; if (!input.hidden) { input.focus(); input.select(); } }
  if (target.hasAttribute('data-contribute')) { const amount = Number(prompt('Berapa yang ingin ditambahkan ke tabungan? (Rp)')); if (amount > 0) { addContribution(target.dataset.contribute, amount); render(); } }
  if (target.hasAttribute('data-goal-add')) { const name = prompt('Nama tujuan tabungan baru:'); if (name?.trim()) { const targetAmount = Number(prompt('Target tabungan (Rp):')); if (targetAmount > 0) { state.goals.push({ id: crypto.randomUUID(), name: name.trim(), target: targetAmount, saved: 0, icon: '✨' }); localStorage.setItem('rapi-budget-v1', JSON.stringify(state)); render(); } } }
});
app.addEventListener('change', (event) => {
  if (event.target.id === 'month-filter') { activeMonth = event.target.value; render(); }
  if (event.target.id === 'category-filter') { categoryFilter = event.target.value; render(); }
  if (event.target.matches('[data-budget-input]')) { const input = event.target; const amount = Number(input.value); if (amount >= 0) { setBudget(input.dataset.budgetInput, amount); render(); } }
});
app.addEventListener('keydown', (event) => { if (event.target.matches('[data-budget-input]') && event.key === 'Enter') event.target.blur(); });
app.addEventListener('submit', (event) => {
  if (event.target.id !== 'transaction-form') return;
  event.preventDefault(); const form = new FormData(event.target), id = form.get('id');
  const type = form.get('type'); const transaction = { type, title: form.get('title').trim(), amount: Number(form.get('amount')), date: form.get('date'), note: form.get('note').trim(), category: type === 'income' ? 'income' : form.get('category') };
  if (!transaction.title || transaction.amount <= 0 || !transaction.date) return;
  if (id) updateTransaction(id, transaction); else addTransaction(transaction);
  editingId = null; render();
});
window.addEventListener('storage', () => { location.reload(); });
window.addEventListener('keydown', (event) => { if (event.key === 'Escape') app.querySelector('.modal-backdrop')?.remove(); });
render();
