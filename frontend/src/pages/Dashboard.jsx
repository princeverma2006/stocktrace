import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useApi, getUser, fmtDate, money } from '../api.js';

export const Badge = ({ s }) => <span className={'badge ' + ({ 'In Stock': 'ok', 'Low Stock': 'warn', 'Out of Stock': 'bad' }[s] || 'ok')}>{s}</span>;

export default function Dashboard() {
  const [d] = useApi('/dashboard');
  if (!d) return <div className="muted">Loading…</div>;
  const t = d.totals;
  return (
    <>
      <h1>Dashboard</h1><p className="muted">Welcome back, {getUser().name}. Here’s what’s happening with your stock.</p>
      <div className="stats">
        <div className="stat blue"><small>Total Products</small><b>{t.total}</b><span>{money(t.value)} stock value</span></div>
        <div className="stat cyan"><small>Total Categories</small><b>{t.categories}</b><span>In use</span></div>
        <div className="stat amber"><small>Low Stock</small><b>{t.low}</b><span>Needs attention</span></div>
        <div className="stat red"><small>Out of Stock</small><b>{t.outOfStock}</b><span>Immediate action</span></div>
      </div>
      <div className="grid2">
        <div className="card">
          <h3>Stock Movement (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={d.chart.map(r => ({ ...r, stockIn: +r.stockIn, stockOut: +r.stockOut }))}>
              <CartesianGrid stroke="#1e2d55" vertical={false} /><XAxis dataKey="day" stroke="#7d8bb0" /><YAxis stroke="#7d8bb0" />
              <Tooltip contentStyle={{ background: '#0c1530', border: '1px solid #1e3a8a' }} /><Legend />
              <Area type="monotone" dataKey="stockIn" name="In Stock" stroke="#3b82f6" fill="#3b82f633" />
              <Area type="monotone" dataKey="stockOut" name="Out Stock" stroke="#22c55e" fill="#22c55e22" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="stack">
          <div className="card">
            <h3>Low Stock Products</h3>
            {d.lowList.length === 0 && <p className="muted">Everything is above minimum stock.</p>}
            {d.lowList.map(p => <div className="row" key={p.id}><span>{p.name}</span><span><b>{p.stock}</b> <i className={'dot ' + (p.stock === 0 ? 'bad' : 'warn')} /></span></div>)}
            <Link to="/low-stock" className="link">View all alerts</Link>
          </div>
          <div className="card">
            <h3>Recent Activity</h3>
            {d.recent.map(m => <div className="row" key={m.id}><span>{m.type === 'IN' ? 'Stock added' : 'Stock removed'} – {m.product}</span><small className="muted">{fmtDate(m.created_at)}</small></div>)}
          </div>
        </div>
      </div>
    </>
  );
}
