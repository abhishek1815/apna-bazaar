import { useEffect, useState } from "react";
import api from "../api";

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const load = () =>
    api
      .get("/orders")
      .then((r) => setOrders(r.data))
      .catch((e) =>
        setMessage(e.response?.data?.message || "Could not load orders"),
      );

  useEffect(() => {
    load();
  }, []);

  const update = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setMessage("Order status updated");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not update status");
    }
  };

  return (
    <main className="container page-section">
      <p className="eyebrow">ADMIN / ORDER DESK</p>
      <h1 className="page-heading">
        Orders in motion<span>.</span>
      </h1>

      {message && <div className="alert alert-light border">{message}</div>}

      <div className="order-admin-list">
        {orders.map((o) => (
          <div className="order-admin-card" key={o._id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <span className="eyebrow">
                  ORDER #{o._id.slice(-8).toUpperCase()}
                </span>
                <h5>{o.userId?.name || "Customer"}</h5>
                <small>{o.userId?.email}</small>
              </div>

              <div className="text-end">
                <strong>₹{o.totalAmount.toLocaleString("en-IN")}</strong>
                <p className="text-muted small">
                  {new Date(o.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="order-products my-3">
              {o.items.map((i, index) => (
                <span key={index}>
                  {i.name} × {i.quantity}
                </span>
              ))}
            </div>

            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <span className={`status-pill ${o.status.toLowerCase()}`}>
                {o.status}
              </span>

              <select
                className="form-select status-select"
                value={o.status}
                onChange={(e) => update(o._id, e.target.value)}
              >
                <option>Processing</option>
                <option>Shipped</option>
                <option>Delivered</option>
              </select>
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="empty-state">
            <i className="bi bi-box-seam" />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here.</p>
          </div>
        )}
      </div>
    </main>
  );
}
