export function transactionsCSV(transactions, year = new Date().getFullYear()) {
  const cell = (value) => `"${String(value ?? '').replace(/^[=+@\-]/, "'$&").replaceAll('"', '""')}"`;
  const rows = transactions.filter((item) => item.date.startsWith(`${year}-`)).sort((a, b) => a.date.localeCompare(b.date));
  return '\uFEFF' + [['Tanggal', 'Jenis', 'Transaksi', 'Kategori', 'Jumlah (Rp)', 'Catatan'], ...rows.map((item) => [item.date, item.type === 'income' ? 'Pemasukan' : 'Pengeluaran', item.title, item.category, item.amount, item.note])].map((row) => row.map(cell).join(',')).join('\r\n');
}
export function exportCSV(transactions) {
  const year = new Date().getFullYear(), url = URL.createObjectURL(new Blob([transactionsCSV(transactions, year)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = `rapi-transaksi-${year}.csv`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
