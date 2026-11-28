import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import logo from "../assets/logo.png";
import "../css/sidebar.css";

function Sidebar() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("isLoggedIn");
        navigate("/login", { replace: true });
    };

  return (
    <>
     <aside className={`sidebar${isOpen ? " is-open" : ""}`}>
        <div className="logo">
            <img
                src={logo}
                alt=""
            />
            <span>StockTrace</span>
        </div>

        <button
            type="button"
            className="sidebar-toggle"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(open => !open)}
        >
            {isOpen ? "×" : "☰"}
        </button>

        <nav>
            <NavLink to="/deshboard" aria-label="Dashboard" title="Dashboard"><span className="nav-icon" aria-hidden="true">⌂</span><span className="nav-label">Dashboard</span></NavLink>
            <NavLink to="/products" aria-label="Products" title="Products"><span className="nav-icon" aria-hidden="true">▦</span><span className="nav-label">Products</span></NavLink>
            <NavLink to="/stock-movement" aria-label="Stock movement" title="Stock movement"><span className="nav-icon" aria-hidden="true">⇄</span><span className="nav-label">Stock movement</span></NavLink>
            <NavLink to="/low-stock" aria-label="Low Stock" title="Low Stock"><span className="nav-icon" aria-hidden="true">△</span><span className="nav-label">Low Stock</span></NavLink>
             <NavLink to="/history" aria-label="History" title="History"><span className="nav-icon" aria-hidden="true">◷</span><span className="nav-label">History</span></NavLink>
            <NavLink to="/reports" aria-label="Reports" title="Reports"><span className="nav-icon" aria-hidden="true">▤</span><span className="nav-label">Reports</span></NavLink>
           
        </nav>


        <button
            className="logout"
            onClick={handleLogout}
            aria-label="Logout"
        >
            <span className="nav-icon" aria-hidden="true">↪</span>
            <span className="nav-label">Logout</span>
        </button>
    </aside>

        </>
    );
}

export default Sidebar;