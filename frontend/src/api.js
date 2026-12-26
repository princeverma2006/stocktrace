import { useState, useEffect, useCallback } from 'react';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/auth')) { localStorage.clear(); window.location.href = '/login'; }
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// Loads a GET endpoint; returns [data, reload, error]
export function useApi(path, initial = null) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState('');
  const load = useCallback(() => api(path).then(d => { setData(d); setError(''); }).catch(e => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  return [data, load, error];
}

export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
export const fmtDate = s => s ? new Date(s.replace(' ', 'T')).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
