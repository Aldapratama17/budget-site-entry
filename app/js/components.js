import { categories } from './data.js';
import { escapeHtml, rupiah, dateLabel } from './format.js';
export function header(title, subtitle, action = '') { return `<div class="page-heading"><div><div class="eyebrow">KEUANGAN KELUARGA <span>·</span> NOVEMBER 2026</div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`; }
export function category(id) { return categories.find((item) => item.id === id) || { name: 'Lainnya', icon: '◦', color: '#9aa59c' }; }
export function transactionRows(items, limit = 6, actions = false) {
  if (!items.length) return `<div class="empty-state"><span>◌</span><strong>Belum ada transaksi</strong><p>Transaksi baru akan muncul di sini.</p></div>`;
  return items.slice(0, limit).map((item) => { const cat = item.type === 'income' ? { name: 'Pemasukan', icon: '↗', color: '#5c9b74' } : category(item.category); return `<div class="transaction-row"><div class="cat-icon" style="--cat:${cat.color}">${cat.icon}</div><div class="transaction-info"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(cat.name)} <span>·</span> ${dateLabel(item.date)}</small></div><div class="transaction-amount ${item.type}">${item.type === 'income' ? '+' : '−'}${rupiah(item.amount)}</div>${actions ? `<button class="icon-button row-edit" data-edit="${item.id}" aria-label="Ubah transaksi">···</button>` : ''}</div>`; }).join('');
}
export function progress(value, max, color = '#668f70') { const percent = max ? Math.min(100, Math.round(value / max * 100)) : 0; return `<div class="progress-track"><span style="width:${percent}%;--progress:${color}"></span></div>`; }
