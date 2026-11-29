import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function ProductDetails() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    setP(null);
    setQty(1);
    setMsg("");

    api
      .get(`/products/${id}`)
      .then((r) => setP(r.data))
      .catch(() => setMsg("Product not found"));
  }, [id]);

  const add = async () => {
    if (!user) {
      setMsg("Please log in to add this item.");
      return;
    }

    if (user.role === "admin") {
      setMsg("Please log in with a customer account to add items to your bag.");
      return;
    }

    const quantity = Math.max(1, Math.min(p.stock, Number(qty) || 1));
    setQty(quantity);

    try {
      await api.post("/cart", { productId: p._id, quantity });
      setMsg("Added to your bag.");
    } catch (e) {
      setMsg(e.response?.data?.message || "Could not add item");
    }
  };

  if (!p) {
    return (
      <main className="container page-section detail-page">
        {msg || "Loading product..."}
      </main>
    );
  }

  return (
    <main className="container page-section detail-page">
      <Link to="/products" className="back-link">
        <i className="bi bi-arrow-left" /> Back to collection
      </Link>

      <div className="row g-4 g-lg-5 product-detail">
        <div className="col-md-6">
          <img
            className="detail-image"
            src={p.image}
            alt={p.name}
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/700x800/f0ece3/29483d?text=Apna+Bazaar";
            }}
          />
        </div>

        <div className="col-md-6 detail-copy">
          <p className="eyebrow">{p.category}</p>
          <h1>{p.name}</h1>
          <h3>₹{p.price.toLocaleString("en-IN")}</h3>
          <p>{p.description}</p>
          <p className="stock-note">
            {p.stock > 0 ? `${p.stock} available` : "Currently unavailable"}
          </p>

          <div className="d-flex gap-3 align-items-center">
            <input
              className="form-control quantity-input"
              type="number"
              min="1"
              max={Math.max(1, p.stock)}
              disabled={p.stock < 1}
              value={qty}
              onChange={(e) => {
                const val = e.target.value;

                if (val === "") {
                  setQty("");
                  return;
                }

                const n = Number(val);
                if (Number.isFinite(n)) {
                  setQty(Math.max(1, Math.min(p.stock, Math.floor(n))));
                }
              }}
              onBlur={() => {
                if (!qty || Number(qty) < 1) setQty(1);
              }}
            />

            <button
              className="btn btn-dark rounded-pill px-4"
              disabled={p.stock < 1}
              onClick={add}
            >
              Add to bag <i className="bi bi-bag ms-2" />
            </button>
          </div>

          {msg && (
            <p className="form-message">
              {msg}{" "}
              {(!user || user.role === "admin") && msg.includes("log in") && (
                <Link className="ms-2 fw-semibold text-decoration-underline" to="/login">
                  Log in
                </Link>
              )}
              {msg === "Added to your bag." && (
                <Link className="ms-2 fw-semibold text-decoration-underline" to="/cart">
                  View bag
                </Link>
              )}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
