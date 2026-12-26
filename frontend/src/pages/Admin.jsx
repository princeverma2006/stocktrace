import { useState } from 'react';
import { api, useApi, getUser, fmtDate } from '../api.js';

function useSimpleForm(initial, path, reload) {
  const [f, setF] = useState(initial), [error, setError] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => { e.preventDefault(); try { await api(path, { method: 'POST', body: f }); setF(initial); setError(''); reload(); } catch (err) { setError(err.message); } };
  return { f, set, submit, error };
}

export function Vendors() {
  const [rows, reload] = useApi('/vendors', []), user = getUser(), can = user.role !== 'staff';
  const { f, set, submit, error } = useSimpleForm({ name: '', contact_person: '', phone: '', email: '', address: '' }, '/vendors', reload);
  const del = async v => { if (confirm('Delete ' + v.name + '?')) { await api('/vendors/' + v.id, { method: 'DELETE' }).catch(e => alert(e.message)); reload(); } };
  return (
    <>
      <h1>Vendors</h1>
      {can && <form className="card form" onSubmit={submit}>
        <label>Vendor name *<input value={f.name} onChange={set('name')} /></label><label>Contact person<input value={f.contact_person} onChange={set('contact_person')} /></label>
        <label>Phone<input value={f.phone} onChange={set('phone')} /></label><label>Email<input value={f.email} onChange={set('email')} /></label>
        <label className="full">Address<input value={f.address} onChange={set('address')} /></label>
        {error && <div className="alert full">{error}</div>}<div className="full btns"><button className="btn grad">Add Vendor</button></div>
      </form>}
      <div className="card"><div className="scroll"><table>
        <thead><tr><th>Vendor</th><th>Contact</th><th>Phone</th><th>Email</th><th>Address</th>{user.role === 'admin' && <th>Action</th>}</tr></thead>
        <tbody>{rows.map(v => <tr key={v.id}><td>{v.name}</td><td>{v.contact_person}</td><td>{v.phone}</td><td>{v.email}</td><td>{v.address}</td>
          {user.role === 'admin' && <td><button className="btn sm danger" onClick={() => del(v)}>Delete</button></td>}</tr>)}</tbody>
      </table></div></div>
    </>
  );
}

export function Users() {
  const [rows, reload] = useApi('/users', []), me = getUser();
  const { f, set, submit, error } = useSimpleForm({ name: '', email: '', password: '', role: 'staff' }, '/users', reload);
  const del = async u => { if (confirm('Delete ' + u.name + '?')) { await api('/users/' + u.id, { method: 'DELETE' }).catch(e => alert(e.message)); reload(); } };
  if (me.role !== 'admin') return <div className="alert">Only admins can manage users.</div>;
  return (
    <>
      <h1>Users</h1>
      <form className="card form" onSubmit={submit}>
        <label>Name *<input value={f.name} onChange={set('name')} /></label><label>Email *<input type="email" value={f.email} onChange={set('email')} /></label>
        <label>Password *<input type="password" value={f.password} onChange={set('password')} /></label>
        <label>Role<select value={f.role} onChange={set('role')}><option value="staff">Staff</option><option value="manager">Manager</option><option value="admin">Admin</option></select></label>
        {error && <div className="alert full">{error}</div>}<div className="full btns"><button className="btn grad">Add User</button></div>
      </form>
      <div className="card"><div className="scroll"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Created</th><th>Action</th></tr></thead>
        <tbody>{rows.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td><span className="chip">{u.role}</span></td><td>{fmtDate(u.created_at)}</td>
          <td>{u.id !== me.id && <button className="btn sm danger" onClick={() => del(u)}>Delete</button>}</td></tr>)}</tbody>
      </table></div></div>
    </>
  );
}

export function Settings() {
  const me = getUser(), [f, setF] = useState({ current: '', next: '' }), [msg, setMsg] = useState(null);
  const submit = async e => {
    e.preventDefault();
    try { await api('/auth/change-password', { method: 'POST', body: f }); setMsg({ ok: true, t: 'Password changed.' }); setF({ current: '', next: '' }); }
    catch (err) { setMsg({ ok: false, t: err.message }); }
  };
  return (
    <>
      <h1>Settings</h1>
      <div className="card"><h3>Profile</h3><div className="row"><span>Name</span><b>{me.name}</b></div><div className="row"><span>Email</span><b>{me.email}</b></div><div className="row"><span>Role</span><b>{me.role}</b></div></div>
      <form className="card form" onSubmit={submit}>
        <h3 className="full">Change password</h3>
        <label>Current password<input type="password" value={f.current} onChange={e => setF({ ...f, current: e.target.value })} /></label>
        <label>New password<input type="password" value={f.next} onChange={e => setF({ ...f, next: e.target.value })} /></label>
        {msg && <div className={'full alert' + (msg.ok ? ' okmsg' : '')}>{msg.t}</div>}
        <div className="full btns"><button className="btn grad">Save password</button></div>
      </form>
    </>
  );
}
