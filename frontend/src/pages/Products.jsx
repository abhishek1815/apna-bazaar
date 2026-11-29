import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMin] = useState("");
  const [maxPrice, setMax] = useState("");
  const [notice, setNotice] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      api
        .get("/products", { params: { search, category, minPrice, maxPrice } })
        .then((r) => {
          if (active) {
            setProducts(r.data);
            setNotice(null);
          }
        })
        .catch(() => {
          if (active) {
            setNotice({
              text: "Could not load products. Check that the backend is running.",
            });
          }
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, minPrice, maxPrice]);

  const add = async (p) => {
    if (!user) {
      setNotice({ text: "Please log in to add items to your bag.", login: true });
      return;
    }

    if (user.role === "admin") {
      setNotice({
        text: "Please log in with a customer account to add items to your bag.",
        login: true,
      });
      return;
    }

    try {
      await api.post("/cart", { productId: p._id, quantity: 1 });
      setNotice({ text: `${p.name} added to your bag.`, cart: true });
    } catch (e) {
      setNotice({ text: e.response?.data?.message || "Could not add product." });
    }
  };

  return (
    <main className="container page-section">
      <div className="page-title-row">
        <div>
          <p className="eyebrow"></p>
          <h1>
            Shop the collection<span>.</span>
          </h1>
          <p className="muted-copy">
            Everyday pieces, selected with a little more care.
          </p>
        </div>
        <span className="result-count">{products.length} pieces</span>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <i className="bi bi-search" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find something..."
          />
        </div>

        <select
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All</option>
          <option>Accessories</option>
          <option>Home</option>
          <option>Stationery</option>
          <option>Lifestyle</option>
        </select>

        <input
          className="form-control price-input"
          type="number"
          min="0"
          placeholder="Min ₹"
          value={minPrice}
          onChange={(e) => setMin(e.target.value)}
        />

        <input
          className="form-control price-input"
          type="number"
          min="0"
          placeholder="Max ₹"
          value={maxPrice}
          onChange={(e) => setMax(e.target.value)}
        />
      </div>

      {notice && (
        <div className="alert alert-light border d-flex justify-content-between align-items-center flex-wrap gap-2 sticky-notice">
          <span>{notice.text}</span>
          <div className="d-flex align-items-center gap-3">
            {notice.login && (
              <Link className="fw-semibold text-decoration-underline" to="/login">
                Log in
              </Link>
            )}
            {notice.cart && (
              <Link className="fw-semibold text-decoration-underline" to="/cart">
                View bag
              </Link>
            )}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setNotice(null)}
            />
          </div>
        </div>
      )}

      <div className="row g-4">
        {products.map((p) => (
          <div className="col-6 col-md-4 col-lg-3" key={p._id}>
            <ProductCard product={p} onAdd={add} />
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="empty-state">
          <i className="bi bi-search" />
          <h3>No pieces found</h3>
          <p>Try another search or clear your filters.</p>
        </div>
      )}
    </main>
  );
}
