export const categories = [
  { id: 'groceries', name: 'Belanja dapur', icon: '🥬', color: '#6c9c70', limit: 3200000 },
  { id: 'utilities', name: 'Listrik & air', icon: '⚡', color: '#e1a84d', limit: 950000 },
  { id: 'transport', name: 'Transportasi', icon: '🛵', color: '#6c88c5', limit: 1200000 },
  { id: 'school', name: 'Pendidikan', icon: '📚', color: '#9a78b6', limit: 1800000 },
  { id: 'health', name: 'Kesehatan', icon: '🩺', color: '#d68179', limit: 750000 },
  { id: 'internet', name: 'Internet & pulsa', icon: '📶', color: '#50a69a', limit: 550000 },
  { id: 'household', name: 'Rumah tangga', icon: '🏠', color: '#c58a5a', limit: 900000 },
  { id: 'dining', name: 'Makan di luar', icon: '🍜', color: '#d18b67', limit: 700000 },
];

const rows = [
  ['2026-11-01','income','Gaji bulanan','Gaji Andini',8500000],['2026-11-01','income','Gaji bulanan','Gaji Bima',6200000],['2026-11-02','groceries','Belanja dapur','Belanja mingguan — Pasar Modern',648500],['2026-11-03','transport','Transportasi','Bensin motor',150000],['2026-11-04','utilities','Listrik & air','Token listrik',425000],['2026-11-05','school','Pendidikan','SPP sekolah Naya',1250000],['2026-11-06','dining','Makan di luar','Makan malam keluarga',186000],['2026-11-08','internet','Internet & pulsa','Internet rumah',350000],['2026-11-09','groceries','Belanja dapur','Sayur, buah, dan lauk',382000],['2026-11-11','health','Kesehatan','Vitamin anak',128500],['2026-11-12','transport','Transportasi','Parkir dan bensin',95000],['2026-11-14','household','Rumah tangga','Sabun & kebutuhan rumah',215000],['2026-11-15','groceries','Belanja dapur','Belanja bulanan — Supermarket',875000],['2026-11-16','utilities','Listrik & air','Tagihan air',165000],['2026-11-18','dining','Makan di luar','Nasi padang',98000],['2026-11-20','transport','Transportasi','Ojek online',72000],['2026-11-21','school','Pendidikan','Buku pelajaran',285000],['2026-11-22','groceries','Belanja dapur','Pasar akhir pekan',437000],['2026-11-24','health','Kesehatan','Konsultasi dokter',210000],['2026-11-25','internet','Internet & pulsa','Pulsa keluarga',100000],
  ['2026-10-01','income','Gaji bulanan','Gaji Andini',8500000],['2026-10-01','income','Gaji bulanan','Gaji Bima',6200000],['2026-10-03','groceries','Belanja dapur','Belanja bulanan',1725000],['2026-10-04','utilities','Listrik & air','Listrik dan air',603000],['2026-10-05','school','Pendidikan','SPP sekolah Naya',1250000],['2026-10-08','internet','Internet & pulsa','Internet rumah & pulsa',450000],['2026-10-10','transport','Transportasi','Bensin dan parkir',312000],['2026-10-12','health','Kesehatan','Obat keluarga',185000],['2026-10-15','groceries','Belanja dapur','Pasar mingguan',698000],['2026-10-18','household','Rumah tangga','Perlengkapan rumah',320000],['2026-10-22','dining','Makan di luar','Makan bersama',245000],['2026-10-27','groceries','Belanja dapur','Sayur dan buah',515000],
  ['2026-09-01','income','Gaji bulanan','Gaji Andini',8500000],['2026-09-01','income','Gaji bulanan','Gaji Bima',6200000],['2026-09-02','groceries','Belanja dapur','Belanja bulanan',1835000],['2026-09-04','utilities','Listrik & air','Listrik dan air',575000],['2026-09-05','school','Pendidikan','SPP dan seragam Naya',1510000],['2026-09-07','transport','Transportasi','Bensin bulanan',375000],['2026-09-09','internet','Internet & pulsa','Internet rumah',350000],['2026-09-13','health','Kesehatan','Vitamin dan obat',245000],['2026-09-16','groceries','Belanja dapur','Pasar mingguan',745000],['2026-09-20','dining','Makan di luar','Makan akhir pekan',192000],['2026-09-24','household','Rumah tangga','Kebutuhan rumah',285000],['2026-09-28','groceries','Belanja dapur','Belanja pasar',526000],
];

export const sampleState = {
  transactions: rows.map(([date, category, note, title, amount], index) => ({ id: `seed-${index + 1}`, date, category, note, title, amount: Number(amount), type: category === 'income' ? 'income' : 'expense' })),
  budgets: Object.fromEntries(categories.map(({ id, limit }) => [id, limit])),
  goals: [{ id: 'goal-school', name: 'Dana pendidikan Naya', target: 12000000, saved: 7350000, icon: '🎓' }, { id: 'goal-emergency', name: 'Dana darurat', target: 20000000, saved: 11200000, icon: '🌱' }],
};
