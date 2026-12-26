import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { Logo } from '../App.jsx';

export default function Login() {
  const [login, setLogin] = useState(''), [password, setPassword] = useState('');
  const [show, setShow] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const { token, user } = await api('/auth/login', { method: 'POST', body: { login, password } });
      localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); nav('/dashboard');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-brand"><Logo size={64} /><h2>StockTrace</h2><small>Smart Inventory Management</small></div>
        <form onSubmit={submit}>
          <h2>Welcome Back!</h2><p className="muted">Login to your account</p>
          <input placeholder="Email / Username" value={login} onChange={e => setLogin(e.target.value)} />
          <div className="pw"><input type={show ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" className="eye" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>
          {error && <div className="alert">{error}</div>}
          <button className="btn grad" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
        </form>
      </div>
    </div>
  );
}
