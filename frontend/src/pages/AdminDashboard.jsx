import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/products"), api.get("/orders")])
      .then(([pRes, oRes]) => {
        setProducts(pRes.data);
        setOrders(oRes.data);
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load dashboard data"),
      );
  }, []);

  const revenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <main className="container page-section admin-page">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
        <div>
          <p className="eyebrow">APNA BAZAAR / CONTROL ROOM</p>
          <h1 className="page-heading">
            A good day to <em>get things done.</em>
          </h1>
          <p className="muted-copy">
            A clear view of what's happening in your store.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="btn btn-dark rounded-pill px-4"
        >
          <i className="bi bi-plus-lg me-2" />
          Add a product
        </Link>
      </div>

      {error && <div className="alert alert-danger mt-4">{error}</div>}

      <div className="row g-3 my-4">
        <div className="col-6 col-lg-4">
          <div className="stat-card">
            <span>GROSS ORDER VALUE</span>
            <strong>₹{revenue.toLocaleString("en-IN")}</strong>
            <small>Across all placed orders</small>
          </div>
        </div>

        <div className="col-6 col-lg-4">
          <div className="stat-card">
            <span>ORDERS RECEIVED</span>
            <strong>{orders.length}</strong>
            <small>Customer purchases</small>
          </div>
        </div>

        <div className="col-6 col-lg-4">
          <div className="stat-card">
            <span>LIVE PRODUCTS</span>
            <strong>{products.length}</strong>
            <small>Items in your catalogue</small>
          </div>
        </div>
      </div>

      <div className="admin-shortcuts">
        <Link to="/admin/products" className="admin-shortcut">
          <span>
            <i className="bi bi-grid" /> Catalogue
          </span>
          <i className="bi bi-arrow-up-right" />
        </Link>

        <Link to="/admin/orders" className="admin-shortcut">
          <span>
            <i className="bi bi-box-seam" /> Order desk
          </span>
          <i className="bi bi-arrow-up-right" />
        </Link>
      </div>

      <div className="section-heading mt-5">
        <div>
          <p className="eyebrow">LATEST ACTIVITY</p>
          <h2>
            Recent orders<span>.</span>
          </h2>
        </div>

        <Link className="text-link" to="/admin/orders">
          All orders <i className="bi bi-arrow-up-right" />
        </Link>
      </div>

      <div className="table-responsive admin-table-wrap">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>ORDER</th>
              <th>CUSTOMER</th>
              <th>DATE</th>
              <th>STATUS</th>
              <th className="text-end">TOTAL</th>
            </tr>
          </thead>

          <tbody>
            {orders.slice(0, 6).map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8).toUpperCase()}</td>
                <td>{o.userId?.name || "Customer"}</td>
                <td>{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                <td>
                  <span className={`status-pill ${o.status.toLowerCase()}`}>
                    {o.status}
                  </span>
                </td>
                <td className="text-end">
                  ₹{o.totalAmount.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <p className="p-4 text-muted">No orders have been placed yet.</p>
        )}
      </div>
    </main>
  );
}
