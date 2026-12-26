import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api, useApi } from '../api.js';

const empty = { name: '', sku: '', category_id: '', vendor_id: '', unit_price: '', stock: '', min_stock: '', location: '', description: '' };

function Field({ label, type = 'text', req, value, onChange, children }) {
  return (
    <label>{label}{req && ' *'}{children || <input type={type} value={value} onChange={onChange} placeholder={'Enter ' + label.toLowerCase()} />}</label>
  );
}

export default function ProductForm() {
  const { id } = useParams(), nav = useNavigate();
  const [f, setF] = useState(empty), [error, setError] = useState('');
  const [cats] = useApi('/categories', []), [vendors] = useApi('/vendors', []);
  useEffect(() => { if (id) api('/products/' + id).then(p => setF({ ...empty, ...p, category_id: p.category_id || '', vendor_id: p.vendor_id || '' })).catch(e => setError(e.message)); }, [id]);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError('');
    try { await api(id ? '/products/' + id : '/products', { method: id ? 'PUT' : 'POST', body: f }); nav('/products'); }
    catch (err) { setError(err.message); }
  };
  return (
    <>
      <h1><Link to="/products" className="back">←</Link> {id ? 'Edit Product' : 'Add New Product'}</h1>
      <form className="card form" onSubmit={submit}>
        <Field label="Product Name" req value={f.name} onChange={set('name')} /><Field label="SKU" req value={f.sku} onChange={set('sku')} />
        <Field label="Category"><select value={f.category_id} onChange={set('category_id')}><option value="">Select category</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Vendor"><select value={f.vendor_id} onChange={set('vendor_id')}><option value="">Select vendor</option>{vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
        <Field label="Unit Price (₹)" type="number" req value={f.unit_price} onChange={set('unit_price')} /><Field label="Current Stock" type="number" req value={f.stock} onChange={set('stock')} />
        <Field label="Minimum Stock" type="number" req value={f.min_stock} onChange={set('min_stock')} /><Field label="Location" value={f.location} onChange={set('location')} />
        <div className="full"><Field label="Description" value={f.description} onChange={set('description')} /></div>
        {error && <div className="alert full">{error}</div>}
        <div className="full btns"><button type="button" className="btn" onClick={() => setF(empty)}>Reset</button><button className="btn grad">{id ? 'Save Changes' : 'Add Product'}</button></div>
      </form>
    </>
  );
}
