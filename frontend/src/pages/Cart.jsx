import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Cart() {
  const [cart, setCart] = useState({ items: [] });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const load = () =>
    api
      .get("/cart")
      .then((r) => setCart(r.data))
      .catch((e) => setMsg(e.response?.data?.message || "Could not load cart"));

  useEffect(() => {
    load();
  }, []);

  const update = async (id, quantity) => {
    setMsg("");

    try {
      const r = await api.put(`/cart/${id}`, { quantity });
      setCart(r.data.data);
    } catch (e) {
      setMsg(e.response?.data?.message || "Could not update quantity");
    }
  };

  const remove = async (id) => {
    setMsg("");

    try {
      const r = await api.delete(`/cart/${id}`);
      setCart(r.data.data);
    } catch (e) {
      setMsg(e.response?.data?.message || "Could not remove item");
    }
  };

  const validItems = (cart.items || []).filter((i) => i.productId);

  const hasStockIssue = validItems.some(
    (i) => i.productId.stock < 1 || i.quantity > i.productId.stock,
  );

  const total = validItems.reduce(
    (sum, i) => sum + i.productId.price * i.quantity,
    0,
  );

  const placeOrder = async () => {
    setBusy(true);
    setMsg("");

    try {
      await api.post("/orders");
      navigate("/orders", {
        state: { success: "Your order has been placed." },
      });
    } catch (e) {
      setMsg(e.response?.data?.message || "Could not place order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container page-section">
      <p className="eyebrow">YOUR PICKS</p>
      <h1 className="page-heading">
        Your bag<span>.</span>
      </h1>

      {msg && <div className="alert alert-warning">{msg}</div>}

      {validItems.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-bag" />
          <h3>Your bag is taking a breather.</h3>
          <p>Find something useful, lovely or both.</p>
          <Link className="btn btn-dark rounded-pill px-4" to="/products">
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="row g-5">
          <div className="col-lg-8">
            {validItems.map((i) => {
              const p = i.productId;

              return (
                <div className="cart-item" key={p._id}>
                  <img
                    src={p.image}
                    alt={p.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/700x800/f0ece3/29483d?text=Apna+Bazaar";
                    }}
                  />

                  <div className="flex-grow-1">
                    <span className="eyebrow">{p.category}</span>
                    <h5>{p.name}</h5>
                    <strong>₹{p.price.toLocaleString("en-IN")}</strong>

                    {p.stock < 1 ? (
                      <p className="text-danger small mb-0 mt-1">
                        Currently out of stock. Remove to continue.
                      </p>
                    ) : i.quantity > p.stock ? (
                      <p className="text-danger small mb-0 mt-1">
                        Only {p.stock} left in stock.
                      </p>
                    ) : null}

                    <div className="d-flex gap-2 align-items-center mt-3">
                      <button
                        className="qty-btn"
                        onClick={() => update(p._id, i.quantity - 1)}
                        disabled={i.quantity <= 1}
                      >
                        −
                      </button>
                      <span>{i.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => update(p._id, i.quantity + 1)}
                        disabled={i.quantity >= p.stock}
                      >
                        +
                      </button>
                      <button
                        className="remove-link ms-3"
                        onClick={() => remove(p._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <strong>
                    ₹{(p.price * i.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              );
            })}
          </div>

          <div className="col-lg-4">
            <div className="summary-card">
              <p className="eyebrow">ORDER SUMMARY</p>

              <div className="summary-line">
                <span>Subtotal</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <div className="summary-line">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>

              <hr />

              <div className="summary-line total-line">
                <span>Total</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <button
                className="btn btn-dark rounded-pill w-100 mt-3"
                onClick={placeOrder}
                disabled={busy || hasStockIssue}
              >
                {busy ? "Placing order..." : "Place order"}
              </button>

              <small className="d-block text-muted mt-3">
                Payment is not collected in this college project demo.
              </small>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
