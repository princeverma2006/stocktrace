import { Routes, Route, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { getUser } from './api.js';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import ProductForm from './pages/ProductForm.jsx';
import StockMovement from './pages/StockMovement.jsx';
import LowStock from './pages/LowStock.jsx';
import History from './pages/History.jsx';
import Reports from './pages/Reports.jsx';
import { Vendors, Users, Settings } from './pages/Admin.jsx';

export const Logo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path d="M16 2 28 9v14l-12 7L4 23V9z" fill="#2563eb" /><path d="M16 2 28 9l-12 7L4 9z" fill="#60a5fa" />
    <path d="M16 16v14l12-7V9z" fill="#7c3aed" />
  </svg>
);

const NAV = [
  ['/dashboard', 'Dashboard', '▦'], ['/products', 'Products', '▣'], ['/movement', 'Stock Movement', '⇅'],
  ['/low-stock', 'Low Stock Alerts', '⚠'], ['/history', 'Activity History', '◷'], ['/reports', 'Reports', '▤'],
  ['/vendors', 'Vendors', '⚑'], ['/users', 'Users', '☺', 'admin'], ['/settings', 'Settings', '⚙']
];

function Layout() {
  const user = getUser(), nav = useNavigate();
  if (!user) return <Navigate to="/login" replace />;
  const logout = () => { localStorage.clear(); nav('/login'); };
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><Logo /> StockTrace</div>
        {NAV.filter(n => !n[3] || n[3] === user.role).map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === '/dashboard'} className={({ isActive }) => 'nav' + (isActive ? ' active' : '')}>
            <span className="ico">{icon}</span>{label}
          </NavLink>
        ))}
        <button className="nav logout" onClick={logout}><span className="ico">⏻</span>Logout</button>
      </aside>
      <main className="main">
        <div className="topbar">
          
          <span className="avatar">{user.name[0]}</span><b>{user.role}</b>
        </div>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="movement" element={<StockMovement />} />
        <Route path="low-stock" element={<LowStock />} />
        <Route path="history" element={<History />} />
        <Route path="reports" element={<Reports />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
