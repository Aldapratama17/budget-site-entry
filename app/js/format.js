export const rupiah = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount || 0);
export const compactRupiah = (amount) => amount >= 1000000 ? `Rp ${(amount / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : `Rp ${(amount / 1000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
export const monthKey = (date) => date.slice(0, 7);
export const monthLabel = (key, short = false) => new Intl.DateTimeFormat('id-ID', { month: short ? 'short' : 'long', year: 'numeric' }).format(new Date(`${key}-01T12:00:00`));
export const dateLabel = (date) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`));
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const today = () => new Date().toISOString().slice(0, 10);
