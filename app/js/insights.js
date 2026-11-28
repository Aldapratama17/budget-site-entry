import { categories } from './data.js';
import { fmt, monthLabel, escapeHtml } from './format.js';
import { monthlyTransactions, expensesByCategory, totals } from './metrics.js';
import { header } from './components.js';
export function generateInsights(state, now = new Date()) {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`, previousDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 12);
  const previousMonth = `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, '0')}`;
  const current = monthlyTransactions(state.transactions, month), before = expensesByCategory(monthlyTransactions(state.transactions, previousMonth)), spending = expensesByCategory(current);
  const growth = categories.map((cat) => ({ ...cat, difference: (spending[cat.id] || 0) - (before[cat.id] || 0), previous: before[cat.id] || 0 })).sort((a, b) => b.difference - a.difference)[0];
  const unusual = current.filter((item) => item.type === 'expense').map((item) => {
    const peers = state.transactions.filter((other) => other.id !== item.id && other.type === 'expense' && other.category === item.category && other.date <= item.date).map((other) => other.amount);
    const mean = peers.reduce((sum, amount) => sum + amount, 0) / peers.length, deviation = Math.sqrt(peers.reduce((sum, amount) => sum + (amount - mean) ** 2, 0) / peers.length);
    return { ...item, unusual: peers.length >= 3 && item.amount > mean + 2 * deviation };
  }).filter((item) => item.unusual).sort((a, b) => b.amount - a.amount)[0];
  const sum = totals(current), days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), projectedSpend = sum.expense / now.getDate() * days, projectedBalance = sum.income - projectedSpend;
  return [
    { icon: '↗', label: 'POLA PENGELUARAN', title: growth.difference > 0 ? `${growth.name} tumbuh paling besar` : 'Pengeluaran mulai terkendali', text: growth.difference > 0 ? `${growth.name} naik ${fmt(growth.difference)}${growth.previous ? ` (${Math.round(growth.difference / growth.previous * 100)}%)` : ''} dibanding bulan lalu. Cek kembali alokasinya agar anggaran tetap nyaman. ` : 'Tidak ada kategori yang naik dibanding bulan lalu. Pertahankan kebiasaan mencatat dan sesuaikan batas anggaran bila perlu.', value: fmt(spending[growth.id] || 0), foot: 'Total kategori bulan ini', style: 'growth' },
    { icon: '⌕', label: 'CEK TRANSAKSI', title: unusual ? 'Ada transaksi di luar kebiasaan' : 'Belum ada transaksi tidak biasa', text: unusual ? `${unusual.title} senilai ${fmt(unusual.amount)} lebih tinggi dari rata-rata kategori ditambah dua simpangan baku. Pastikan nominal dan kategorinya sudah benar.` : 'Nominal transaksi masih dalam pola kategori masing-masing. Deteksi membutuhkan sedikitnya tiga transaksi pembanding.', value: unusual ? fmt(unusual.amount) : 'Terpantau', foot: 'Dibanding transaksi terdahulu dalam kategori sama', style: 'unusual' },
    { icon: '◷', label: 'PROYEKSI AKHIR BULAN', title: projectedBalance >= 0 ? 'Masih ada ruang untuk menabung' : 'Saatnya memperlambat pengeluaran', text: `Dengan laju pengeluaran saat ini, sisa pemasukan diperkirakan ${fmt(projectedBalance)} pada akhir ${monthLabel(month)}. Proyeksi memakai pemasukan tercatat dan rata-rata pengeluaran harian.`, value: fmt(projectedBalance), foot: `Perkiraan pengeluaran ${fmt(projectedSpend)} · ${now.getDate()} dari ${days} hari`, style: 'projection' },
  ];
}
export function insightsPage(state) {
  return `${header('Insight keluarga', 'Dari angka sehari-hari, jadi langkah yang lebih berarti.')}<section class="insight-intro"><span>✦</span><div><small>RUANG REFLEKSI</small><h2>Kenali pola. Rencanakan lebih baik.</h2><p>Tiga catatan dari transaksi keluarga bulan ini, diperbarui setiap kali kamu mencatat.</p></div></section><section class="insight-grid">${generateInsights(state).map((insight, index) => `<article class="panel insight-card ${insight.style}"><div class="insight-top"><span class="insight-icon">${insight.icon}</span><small>0${index + 1}</small></div><span class="insight-label">${insight.label}</span><h2>${escapeHtml(insight.title)}</h2><p>${escapeHtml(insight.text)}</p><div class="insight-value">${escapeHtml(insight.value)}</div><small class="insight-foot">${escapeHtml(insight.foot)}</small></article>`).join('')}</section><div class="dashboard-note"><span class="note-spark">✧</span><span>Insight dihitung dari catatan lokal keluarga. Semakin lengkap catatanmu, semakin jelas polanya.</span><a href="#/transactions">Cek transaksi →</a></div>`;
}
