import { useState } from 'react';
import { useApi, fmtDate } from '../api.js';

export default function History() {
  const [rows] = useApi('/movements?limit=300', []), [q, setQ] = useState('');
  const list = rows.filter(m => (m.product + (m.user || '') + (m.reference_no || '')).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1>Activity History</h1>
      <div className="card">
        <div className="filters"><input placeholder="Search product, user or reference…" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="scroll"><table>
          <thead><tr><th>Date &amp; Time</th><th>User</th><th>Product</th><th>Action</th><th>Quantity</th><th>Remarks</th></tr></thead>
          <tbody>{list.map(m => <tr key={m.id}><td>{fmtDate(m.created_at)}</td><td>{m.user}</td><td>{m.product}</td>
            <td><span className={'badge ' + (m.type === 'IN' ? 'ok' : 'bad')}>{m.type === 'IN' ? 'Stock In' : 'Stock Out'}</span></td>
            <td className={m.type === 'IN' ? 'pos' : 'neg'}>{m.type === 'IN' ? '+' : '-'}{m.quantity}</td><td>{[m.reason, m.reference_no].filter(Boolean).join(' · ')}</td></tr>)}</tbody>
        </table></div>
      </div>
    </>
  );
}
