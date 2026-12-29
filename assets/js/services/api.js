// Isi dengan URL deployment Google Apps Script setelah backend siap.
// Jangan menaruh API key, password, atau rahasia server di frontend publik.
export const API_BASE_URL = '';

export async function apiRequest(action, payload = {}) {
  if (!API_BASE_URL) throw new Error('Backend belum dikonfigurasi.');
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, payload })
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}
