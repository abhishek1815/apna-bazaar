import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    api
      .get("/orders/my-orders")
      .then((r) => setOrders(r.data))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load orders"),
      );
  }, []);

  return (
    <main className="container page-section">
      <p className="eyebrow">YOUR APNA BAZAAR HISTORY</p>
      <h1 className="page-heading">
        My orders<span>.</span>
      </h1>

      {location.state?.success && (
        <div className="alert alert-success">{location.state.success}</div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {orders.length === 0 && !error ? (
        <div className="empty-state">
          <i className="bi bi-box-seam" />
          <h3>No orders just yet.</h3>
          <p>Your next favourite thing might be one click away.</p>
        </div>
      ) : (
        orders.map((o) => (
          <div className="order-card" key={o._id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <span className="eyebrow">ORDER PLACED</span>
                <p>{new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
              </div>

              <div>
                <span className="eyebrow">ORDER ID</span>
                <p>#{o._id.slice(-8).toUpperCase()}</p>
              </div>

              <div>
                <span className="eyebrow">STATUS</span>
                <p>
                  <span className={`status-pill ${o.status.toLowerCase()}`}>
                    {o.status}
                  </span>
                </p>
              </div>

              <div>
                <span className="eyebrow">TOTAL</span>
                <p className="fw-bold">
                  ₹{o.totalAmount.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="order-products">
              {o.items.map((i, index) => (
                <span key={index}>
                  {i.name} × {i.quantity}
                </span>
              ))}
            </div>
          </div>
        ))
      )}
    </main>
  );
}
