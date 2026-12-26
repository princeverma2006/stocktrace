import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, useApi, getUser } from '../api.js';
import { Badge } from './Dashboard.jsx';

export default function Products() {
  const [search, setSearch] = useState(''), [category, setCategory] = useState(''), [status, setStatus] = useState('');
  const q = new URLSearchParams({ search, category, status }).toString();
  const [rows, reload, error] = useApi('/products?' + q, []);
  const [cats] = useApi('/categories', []);
  const user = getUser(), nav = useNavigate(), canEdit = user.role !== 'staff';
  const del = async p => { if (confirm(`Delete ${p.name}? Its history will be removed too.`)) { await api('/products/' + p.id, { method: 'DELETE' }).catch(e => alert(e.message)); reload(); } };
  return (
    <>
      <div className="head"><h1>Products</h1>{canEdit && <Link className="btn grad" to="/products/new">+ Add Product</Link>}</div>
      <div className="card">
        <div className="filters">
          <input placeholder="Search by name or SKU…" value={search} onChange={e => setSearch(e.target.value)} />
          <select value={category} onChange={e => setCategory(e.target.value)}><option value="">All Categories</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={status} onChange={e => setStatus(e.target.value)}><option value="">All Stock</option><option>In Stock</option><option>Low Stock</option><option>Out of Stock</option></select>
        </div>
        {error && <div className="alert">{error}</div>}
        <div className="scroll"><table>
          <thead><tr><th>ID</th><th>Product Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th>{canEdit && <th>Action</th>}</tr></thead>
          <tbody>
            {rows.map(p => <tr key={p.id}>
              <td>P{String(p.id).padStart(3, '0')}</td><td>{p.name}</td><td>{p.sku}</td><td>{p.category}</td><td>₹{p.unit_price}</td><td>{p.stock}</td><td><Badge s={p.status} /></td>
              {canEdit && <td className="actions"><button className="btn sm" onClick={() => nav('/products/' + p.id)}>Edit</button>{user.role === 'admin' && <button className="btn sm danger" onClick={() => del(p)}>Delete</button>}</td>}
            </tr>)}
            {rows.length === 0 && <tr><td colSpan="8" className="muted">No products match. Clear the filters or add a product.</td></tr>}
          </tbody>
        </table></div>
        <p className="muted small">Showing {rows.length} products</p>
      </div>
    </>
  );
}
