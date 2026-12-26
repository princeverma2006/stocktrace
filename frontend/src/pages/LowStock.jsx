import { useNavigate } from 'react-router-dom';
import { useApi } from '../api.js';
import { Badge } from './Dashboard.jsx';

export default function LowStock() {
  const [rows] = useApi('/low-stock', []), nav = useNavigate();
  return (
    <>
      <h1>Low Stock Alerts</h1>
      {rows.length > 0 ? <div className="alert">{rows.length} products are at or below the minimum stock level.</div> : <div className="alert okmsg">All products are above minimum stock.</div>}
      <div className="card"><div className="scroll"><table>
        <thead><tr><th>Product</th><th>Current Stock</th><th>Minimum Stock</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.stock}</td><td>{p.min_stock}</td><td><Badge s={p.status} /></td>
          <td><button className="btn sm" onClick={() => nav('/movement')}>Restock</button></td></tr>)}</tbody>
      </table></div></div>
    </>
  );
}
