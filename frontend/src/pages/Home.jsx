import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [notice, setNotice] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    api
      .get("/products")
      .then((r) => setProducts(r.data.slice(0, 4)))
      .catch(() => {});
  }, []);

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
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">THE LITTLE THINGS, THOUGHTFULLY CHOSEN</p>
            <h1>
              Make room for
              <br />
              <em>the everyday.</em>
            </h1>
            <p className="hero-description">
              Useful objects. Considered details. Pieces that make ordinary days
              feel a little more yours.
            </p>
            <Link
              to="/products"
              className="btn btn-dark rounded-pill hero-button"
            >
              Explore the collection <i className="bi bi-arrow-up-right ms-2" />
            </Link>
            <div className="hero-note">
              <span className="note-line" /> A slower kind of shopping
            </div>
          </div>

          <div className="hero-art">
            <img
              src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=1100"
              alt="Warm, thoughtfully styled home objects"
            />
            <div className="art-caption">
              <span>01 / OBJECTS FOR LIVING</span>
              <strong>Find your kind of lovely.</strong>
            </div>
            <div className="round-stamp">
              MADE FOR
              <br />
              YOUR
              <br />
              EVERYDAY
            </div>
          </div>
        </div>
      </section>

      <section className="container collection-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A FEW GOOD FINDS</p>
            <h2>
              Popular right now<span>.</span>
            </h2>
          </div>
          <Link to="/products" className="text-link">
            View the collection <i className="bi bi-arrow-up-right" />
          </Link>
        </div>

        {notice && (
          <div className="alert alert-light border d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 sticky-notice">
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
            <div className="col-6 col-lg-3" key={p._id}>
              <ProductCard product={p} onAdd={add} />
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <p className="text-muted">
            Products will appear here after the database is seeded.
          </p>
        )}
      </section>

      <section className="manifesto">
        <div className="container manifesto-inner">
          <span className="manifesto-mark">ab.</span>
          <p>
            Less noise. Better choices.
            <br />
            <em>Things worth keeping.</em>
          </p>
          <Link to="/products">
            Shop with intention <i className="bi bi-arrow-up-right" />
          </Link>
        </div>
      </section>
    </>
  );
}
