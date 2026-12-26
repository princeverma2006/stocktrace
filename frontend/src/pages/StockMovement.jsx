import { useState } from 'react';
import { api, useApi, fmtDate } from '../api.js';

const REASONS = { IN: ['Supplier delivery', 'Customer return', 'Stock correction'], OUT: ['Customer order', 'Damaged', 'Expired', 'Internal use'] };

export default function StockMovement() {
  const [type, setType] = useState('IN');
  const blank = { product_id: '', quantity: '', reason: '', reference_no: '', received_by: '' };
  const [f, setF] = useState(blank), [msg, setMsg] = useState(null);
  const [products, reloadP] = useApi('/products', []), [users] = useApi('/users', []);
  const [recent, reloadM] = useApi('/movements?limit=6', []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setMsg(null);
    try { await api('/movements', { method: 'POST', body: { ...f, type } }); setMsg({ ok: true, t: 'Stock updated.' }); setF(blank); reloadP(); reloadM(); }
    catch (err) { setMsg({ ok: false, t: err.message }); }
  };
  const sel = products.find(p => p.id == f.product_id);
  return (
    <>
      <h1>Stock Movement</h1>
      <div className="grid2">
        <form className="card" onSubmit={submit}>
          <div className="tabs">{['IN', 'OUT'].map(t => <button type="button" key={t} className={type === t ? 'on' : ''} onClick={() => { setType(t); setF({ ...f, reason: '' }); }}>Stock {t === 'IN' ? 'In' : 'Out'}</button>)}</div>
          <div className="form">
            <label>Product *<select value={f.product_id} onChange={set('product_id')}><option value="">Select product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label>Quantity *<input type="number" min="1" value={f.quantity} onChange={set('quantity')} placeholder="Enter quantity" /></label>
            <label>Reason<select value={f.reason} onChange={set('reason')}><option value="">Select reason</option>{REASONS[type].map(r => <option key={r}>{r}</option>)}</select></label>
            <label>Reference No.<input value={f.reference_no} onChange={set('reference_no')} placeholder="PO / order number" /></label>
            <label className="full">Received / handled by<select value={f.received_by} onChange={set('received_by')}><option value="">Select user</option>{users.map(u => <option key={u.id}>{u.name}</option>)}</select></label>
          </div>
          {sel && <p className="muted small">Current stock of {sel.name}: <b>{sel.stock}</b> (minimum {sel.min_stock})</p>}
          {msg && <div className={msg.ok ? 'alert okmsg' : 'alert'}>{msg.t}</div>}
          <button className={'btn ' + (type === 'IN' ? 'green' : 'redbtn') + ' wide'}>{type === 'IN' ? 'Add Stock In' : 'Remove Stock Out'}</button>
        </form>
        <div className="card">
          <h3>Recent Transactions</h3>
          {recent.map(m => <div className="row" key={m.id}>
            <span><b>{m.product}</b><br /><small className="muted">{fmtDate(m.created_at)}</small></span>
            <span className={m.type === 'IN' ? 'pos' : 'neg'}>{m.type === 'IN' ? '+' : '-'}{m.quantity}<br /><small>{m.type === 'IN' ? 'Stock In' : 'Stock Out'}</small></span>
          </div>)}
        </div>
      </div>
    </>
  );
}
