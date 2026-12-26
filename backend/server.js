require('dotenv').config();
const express = require('express'), cors = require('cors');
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const db = require('./db');
const app = express(); app.use(cors()); app.use(express.json());
const SECRET = process.env.JWT_SECRET || 'dev_secret';

const wrap = fn => (req, res) => fn(req, res).catch(e => {
  console.error(e);
  res.status(500).json({ error: e.code === 'ER_DUP_ENTRY' ? 'Duplicate value (SKU / email / username already exists)' : 'Server error' });
});
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').slice(7), SECRET);
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Only administrators can access this application' });
    next();
  }
  catch { res.status(401).json({ error: 'Please log in again' }); }
};
const role = (...r) => (req, res, next) => r.includes(req.user.role) ? next() : res.status(403).json({ error: 'You do not have permission' });
const STATUS = `CASE WHEN p.stock=0 THEN 'Out of Stock' WHEN p.stock<=p.min_stock THEN 'Low Stock' ELSE 'In Stock' END`;
const PROD = `SELECT p.*, c.name category, v.name vendor, ${STATUS} status FROM products p
  LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN vendors v ON v.id=p.vendor_id`;

// ---------- Auth ----------
app.post('/api/auth/login', wrap(async (req, res) => {
  const { login, password } = req.body;
  const [[u]] = await db.query('SELECT * FROM users WHERE email=? OR username=?', [login, login]);
  if (!u || !(await bcrypt.compare(password || '', u.password_hash))) return res.status(401).json({ error: 'Invalid email/username or password' });
  if (u.role !== 'admin') return res.status(403).json({ error: 'Only administrators can log in' });
  const user = { id: u.id, name: u.name, email: u.email, role: u.role };
  res.json({ token: jwt.sign(user, SECRET, { expiresIn: '12h' }), user });
}));
app.post('/api/auth/change-password', auth, wrap(async (req, res) => {
  const { current, next } = req.body;
  const [[u]] = await db.query('SELECT * FROM users WHERE id=?', [req.user.id]);
  if (!(await bcrypt.compare(current || '', u.password_hash))) return res.status(400).json({ error: 'Current password is wrong' });
  if (!next || next.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
  await db.query('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(next, 10), u.id]);
  res.json({ ok: true });
}));

// ---------- Dashboard ----------
app.get('/api/dashboard', auth, wrap(async (req, res) => {
  const [[t]] = await db.query('SELECT COUNT(*) total, COALESCE(SUM(stock=0),0) outOfStock, COALESCE(SUM(stock>0 AND stock<=min_stock),0) low, COALESCE(SUM(stock*unit_price),0) value FROM products');
  const [[c]] = await db.query('SELECT COUNT(*) n FROM categories');
  const [chart] = await db.query(`SELECT DATE(created_at) d, DATE_FORMAT(created_at,'%d %b') day,
      SUM(CASE WHEN type='IN' THEN quantity ELSE 0 END) stockIn, SUM(CASE WHEN type='OUT' THEN quantity ELSE 0 END) stockOut
    FROM stock_movements WHERE created_at>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) GROUP BY d, day ORDER BY d`);
  const [lowList] = await db.query(`${PROD} WHERE p.stock<=p.min_stock ORDER BY p.stock LIMIT 5`);
  const [recent] = await db.query(`SELECT m.*, p.name product, u.name user FROM stock_movements m JOIN products p ON p.id=m.product_id LEFT JOIN users u ON u.id=m.user_id ORDER BY m.created_at DESC, m.id DESC LIMIT 5`);
  res.json({ totals: { ...t, categories: c.n }, chart, lowList, recent });
}));

// ---------- Categories ----------
app.get('/api/categories', auth, wrap(async (_, res) => res.json((await db.query('SELECT * FROM categories ORDER BY name'))[0])));

// ---------- Products ----------
app.get('/api/products', auth, wrap(async (req, res) => {
  const { search = '', category = '', status = '' } = req.query;
  let sql = `${PROD} WHERE (p.name LIKE ? OR p.sku LIKE ?)`; const a = [`%${search}%`, `%${search}%`];
  if (category) { sql += ' AND p.category_id=?'; a.push(category); }
  if (status) { sql += ` AND (${STATUS})=?`; a.push(status); }
  res.json((await db.query(sql + ' ORDER BY p.id', a))[0]);
}));
app.get('/api/products/:id', auth, wrap(async (req, res) => {
  const [[p]] = await db.query(`${PROD} WHERE p.id=?`, [req.params.id]);
  p ? res.json(p) : res.status(404).json({ error: 'Product not found' });
}));
const prodVals = b => [b.sku, b.name, b.category_id || null, b.vendor_id || null, b.unit_price || 0, b.stock || 0, b.min_stock || 0, b.location || '', b.description || ''];
app.post('/api/products', auth, role('admin', 'manager'), wrap(async (req, res) => {
  if (!req.body.name || !req.body.sku) return res.status(400).json({ error: 'Name and SKU are required' });
  const [r] = await db.query('INSERT INTO products (sku,name,category_id,vendor_id,unit_price,stock,min_stock,location,description) VALUES (?,?,?,?,?,?,?,?,?)', prodVals(req.body));
  res.json({ id: r.insertId });
}));
app.put('/api/products/:id', auth, role('admin', 'manager'), wrap(async (req, res) => {
  await db.query('UPDATE products SET sku=?,name=?,category_id=?,vendor_id=?,unit_price=?,stock=?,min_stock=?,location=?,description=? WHERE id=?', [...prodVals(req.body), req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/products/:id', auth, role('admin'), wrap(async (req, res) => {
  await db.query('DELETE FROM products WHERE id=?', [req.params.id]); res.json({ ok: true });
}));

// ---------- Stock movements ----------
app.post('/api/movements', auth, wrap(async (req, res) => {
  const { product_id, type, quantity, reason, reference_no, received_by } = req.body;
  const qty = parseInt(quantity);
  if (!product_id || !['IN', 'OUT'].includes(type) || !(qty > 0)) return res.status(400).json({ error: 'Choose a product and enter a quantity above 0' });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[p]] = await conn.query('SELECT stock FROM products WHERE id=? FOR UPDATE', [product_id]);
    if (!p) throw Object.assign(new Error('Product not found'), { status: 404 });
    if (type === 'OUT' && qty > p.stock) throw Object.assign(new Error(`Only ${p.stock} in stock`), { status: 400 });
    await conn.query('UPDATE products SET stock=stock+? WHERE id=?', [type === 'IN' ? qty : -qty, product_id]);
    await conn.query('INSERT INTO stock_movements (product_id,user_id,type,quantity,reason,reference_no,received_by) VALUES (?,?,?,?,?,?,?)', [product_id, req.user.id, type, qty, reason, reference_no, received_by]);
    await conn.commit(); res.json({ ok: true });
  } catch (e) { await conn.rollback(); res.status(e.status || 500).json({ error: e.message }); }
  finally { conn.release(); }
}));
app.get('/api/movements', auth, wrap(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 200, 500);
  res.json((await db.query(`SELECT m.*, p.name product, u.name user FROM stock_movements m JOIN products p ON p.id=m.product_id LEFT JOIN users u ON u.id=m.user_id ORDER BY m.created_at DESC, m.id DESC LIMIT ${limit}`))[0]);
}));

// ---------- Low stock ----------
app.get('/api/low-stock', auth, wrap(async (_, res) => res.json((await db.query(`${PROD} WHERE p.stock<=p.min_stock ORDER BY p.stock`))[0])));

// ---------- Reports ----------
app.get('/api/reports', auth, wrap(async (req, res) => {
  const { from, to, product = '' } = req.query;
  if (!from || !to) return res.status(400).json({ error: 'Choose a date range' });
  const a = [from, to, from, to, to]; let where = '';
  if (product) { where = 'WHERE p.id=?'; a.push(product); }
  const [rows] = await db.query(`SELECT p.id, p.name, p.unit_price, p.stock,
    COALESCE(SUM(CASE WHEN m.type='IN' AND m.created_at>=? AND m.created_at<DATE_ADD(?,INTERVAL 1 DAY) THEN m.quantity END),0) stock_in,
    COALESCE(SUM(CASE WHEN m.type='OUT' AND m.created_at>=? AND m.created_at<DATE_ADD(?,INTERVAL 1 DAY) THEN m.quantity END),0) stock_out,
    COALESCE(SUM(CASE WHEN m.created_at>=DATE_ADD(?,INTERVAL 1 DAY) THEN IF(m.type='IN',m.quantity,-m.quantity) END),0) after_range
    FROM products p LEFT JOIN stock_movements m ON m.product_id=p.id ${where} GROUP BY p.id ORDER BY p.id`, a);
  res.json(rows.map(r => {
    const closing = r.stock - Number(r.after_range);
    return { id: r.id, name: r.name, opening: closing - Number(r.stock_in) + Number(r.stock_out), stock_in: Number(r.stock_in), stock_out: Number(r.stock_out), closing, value: closing * r.unit_price };
  }));
}));

// ---------- Vendors ----------
app.get('/api/vendors', auth, wrap(async (_, res) => res.json((await db.query('SELECT * FROM vendors ORDER BY name'))[0])));
app.post('/api/vendors', auth, role('admin', 'manager'), wrap(async (req, res) => {
  const b = req.body; if (!b.name) return res.status(400).json({ error: 'Vendor name is required' });
  await db.query('INSERT INTO vendors (name,contact_person,phone,email,address) VALUES (?,?,?,?,?)', [b.name, b.contact_person, b.phone, b.email, b.address]); res.json({ ok: true });
}));
app.delete('/api/vendors/:id', auth, role('admin'), wrap(async (req, res) => { await db.query('DELETE FROM vendors WHERE id=?', [req.params.id]); res.json({ ok: true }); }));

// ---------- Users ----------
app.get('/api/users', auth, wrap(async (_, res) => res.json((await db.query('SELECT id,name,username,email,role,created_at FROM users ORDER BY id'))[0])));
app.post('/api/users', auth, role('admin'), wrap(async (req, res) => {
  const b = req.body; if (!b.name || !b.email || !b.password) return res.status(400).json({ error: 'Name, email and password are required' });
  await db.query('INSERT INTO users (name,username,email,password_hash,role) VALUES (?,?,?,?,?)', [b.name, b.username || b.email.split('@')[0], b.email, await bcrypt.hash(b.password, 10), b.role || 'staff']); res.json({ ok: true });
}));
app.delete('/api/users/:id', auth, role('admin'), wrap(async (req, res) => {
  if (+req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account' });
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]); res.json({ ok: true });
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`StockTrace API running on http://localhost:${PORT}`);
  try { // set demo password (admin123) for seeded users
    await db.query("UPDATE users SET password_hash=? WHERE password_hash='PLACEHOLDER'", [await bcrypt.hash('admin123', 10)]);
  } catch (e) { console.error('DB connection problem:', e.message); }
});
