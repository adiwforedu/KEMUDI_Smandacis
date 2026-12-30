// Isi URL gateway setelah deployment. Jangan menaruh rahasia di frontend publik.
export const API_BASE_URL = 'https://teacher-workspace-api.afriadi443.workers.dev/';
export async function apiRequest(action,payload={}){if(!API_BASE_URL)throw new Error('API Gateway belum dikonfigurasi.');const response=await fetch(API_BASE_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,payload})});if(!response.ok)throw new Error(`API error: ${response.status}`);return response.json();}
