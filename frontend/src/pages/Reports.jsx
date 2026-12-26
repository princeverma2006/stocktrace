import { useEffect, useState } from 'react';
import { api, useApi, money, fmtDate } from '../api.js';
import { Badge } from './Dashboard.jsx';

const iso = d => d.toISOString().slice(0, 10);
const REPORTS = {
  summary: 'Summary',
  lowStock: 'Low Stock',
  movement: 'Stock Movement'
};

export default function Reports() {
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 864e5))), [to, setTo] = useState(iso(new Date()));
  const [product, setProduct] = useState(''), [report, setReport] = useState('summary');
  const [search, setSearch] = useState(''), [rows, setRows] = useState([]), [error, setError] = useState('');
  const [products] = useApi('/products', []);

  useEffect(() => {
    let active = true;
    const query = report === 'summary'
      ? `/reports?${new URLSearchParams({ from, to, product })}`
      : report === 'lowStock' ? '/low-stock' : '/movements?limit=500';
    api(query)
      .then(data => { if (active) { setRows(data); setError(''); } })
      .catch(e => { if (active) { setRows([]); setError(e.message); } });
    return () => { active = false; };
  }, [report, from, to, product]);

  const visibleRows = rows.filter(row => {
    if (report === 'lowStock' && product && String(row.id) !== product) return false;
    return !search || Object.values(row).some(value => String(value ?? '').toLowerCase().includes(search.toLowerCase()));
  });

  const exportCsv = () => {
    let header, data;
    if (report === 'summary') {
      header = ['Product', 'Opening Stock', 'Stock In', 'Stock Out', 'Closing Stock', 'Value (INR)'];
      data = visibleRows.map(r => [r.name, r.opening, r.stock_in, r.stock_out, r.closing, r.value]);
    } else if (report === 'lowStock') {
      header = ['Product', 'Current Stock', 'Minimum Stock', 'Status'];
      data = visibleRows.map(r => [r.name, r.stock, r.min_stock, r.status]);
    } else {
      header = ['Date', 'Product', 'Type', 'Quantity', 'Reason', 'Reference No.', 'Handled By'];
      data = visibleRows.map(r => [fmtDate(r.created_at), r.product, r.type, r.quantity, r.reason, r.reference_no, r.received_by || r.user]);
    }

    const escape = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [header, ...data].map(row => row.map(escape).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = report === 'summary'
      ? `stocktrace-${report}-${from}-to-${to}.csv`
      : `stocktrace-${report}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <h1>Reports</h1>
      <div className="card">
        <div className="filters">
          <input type="text" placeholder="Search this report…" value={search} onChange={e => setSearch(e.target.value)} />
          <select value={report} onChange={e => setReport(e.target.value)}>
            {Object.entries(REPORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {report === 'summary' && <>
            <input aria-label="From date" type="date" value={from} onChange={e => setFrom(e.target.value)} />
            <input aria-label="To date" type="date" value={to} onChange={e => setTo(e.target.value)} />
            <select aria-label="Product" value={product} onChange={e => setProduct(e.target.value)}>
              <option value="">All Products</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </>}
          {report === 'lowStock' && <select aria-label="Product" value={product} onChange={e => setProduct(e.target.value)}>
            <option value="">All Products</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>}
          <button className="btn green" onClick={exportCsv} disabled={!visibleRows.length}>Export CSV</button>
        </div>
        {error && <div className="alert">{error}</div>}
        <div className="scroll"><table>
          {report === 'summary' ? <>
            <thead><tr><th>Product</th><th>Opening Stock</th><th>Stock In</th><th>Stock Out</th><th>Closing Stock</th><th>Value (₹)</th></tr></thead>
            <tbody>{visibleRows.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.opening}</td><td className="pos">{r.stock_in}</td><td className="neg">{r.stock_out}</td><td>{r.closing}</td><td>{money(r.value)}</td></tr>)}</tbody>
            {visibleRows.length > 0 && <tfoot><tr><td colSpan="5"><b>Total value</b></td><td><b>{money(visibleRows.reduce((s, r) => s + r.value, 0))}</b></td></tr></tfoot>}
          </> : report === 'lowStock' ? <>
            <thead><tr><th>Product</th><th>Current Stock</th><th>Minimum Stock</th><th>Status</th></tr></thead>
            <tbody>{visibleRows.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.stock}</td><td>{r.min_stock}</td><td><Badge s={r.status} /></td></tr>)}</tbody>
          </> : <>
            <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Quantity</th><th>Reason</th><th>Reference No.</th><th>Handled By</th></tr></thead>
            <tbody>{visibleRows.map(r => <tr key={r.id}><td>{fmtDate(r.created_at)}</td><td>{r.product}</td><td className={r.type === 'IN' ? 'pos' : 'neg'}>{r.type}</td><td>{r.quantity}</td><td>{r.reason}</td><td>{r.reference_no}</td><td>{r.received_by || r.user}</td></tr>)}</tbody>
          </>}
          {visibleRows.length === 0 && <tbody><tr><td colSpan={report === 'movement' ? 7 : report === 'summary' ? 6 : 4} className="muted">No matching records.</td></tr></tbody>}
        </table></div>
      </div>
    </>
  );
}
