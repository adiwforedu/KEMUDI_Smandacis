// Penyimpanan lokal hanya untuk preferensi UI non-sensitif.
// Jangan menyimpan password, token akses, atau data pribadi murid di localStorage.
export const preferences = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(`tw:${key}`)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem(`tw:${key}`, JSON.stringify(value));
  }
};
