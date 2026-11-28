import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './sidebar';
import PageHeader from "./PageHeader";
import "../css/lowstock.css";
import { apiRequest } from "../api";

const LowStock = () => {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await apiRequest("/products");

                if (data.success) {
                    setProducts(data.products);
                } else {
                    setError("Unable to load products.");
                }
            } catch (error) {
                console.error(error);
                setError("Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Products that need restocking
    const lowStockProducts = products.filter(
        product =>
            Number(product.quantity) <= Number(product.minimum_stock)
    );
    const searchTerm = search.trim().toLowerCase();
    const filteredLowStockProducts = lowStockProducts.filter(product =>
        String(product.product_name || "").toLowerCase().includes(searchTerm) ||
        String(product.sku || "").toLowerCase().includes(searchTerm)
    );

    return (
        <div className="deshboard">
            <Sidebar />

            <main className="main-content">
                <PageHeader title="Low Stock Alerts" />

                <div className="content-card">
                    {!loading && !error && lowStockProducts.length > 0 && (
                        <div className="stock-alert-banner" role="status">
                            <span aria-hidden="true">⚠</span>
                            Some products are below the minimum stock level.
                        </div>
                    )}
                    {!loading && !error && lowStockProducts.length > 0 && (
                        <label className="low-stock-search">
                            <span aria-hidden="true">⌕</span>
                            <input
                                type="search"
                                aria-label="Search low stock products"
                                placeholder="Search by product name or SKU..."
                                value={search}
                                onChange={event => setSearch(event.target.value)}
                            />
                        </label>
                    )}
                    {loading ? (
                        <p>Loading products...</p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : lowStockProducts.length === 0 ? (
                        <div className="no-products">
                            All products have sufficient stock.
                        </div>
                    ) : filteredLowStockProducts.length === 0 ? (
                        <div className="no-products">
                            No low stock products match your search.
                        </div>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current Stock</th>
                                        <th>Minimum Stock</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody id="lowStockTable">
                                    {filteredLowStockProducts.map(product => (
                                        <tr key={product.id}>
                                            <td>{product.product_name}</td>
                                            <td>{product.quantity}</td>
                                            <td>{product.minimum_stock}</td>
                                            <td>
                                                <span className="status low">
                                                    {Number(product.quantity) === 0
                                                        ? "Out of Stock"
                                                        : "Low Stock"}
                                                </span>
                                            </td>
                                            <td>
                                                <button className='restock-btn'
                                                    onClick={() =>
                                                        navigate("/stock-movement", {
                                                            state: { product }
                                                        })
                                                    }
                                                >
                                                    Restock
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default LowStock;
