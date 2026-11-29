import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");

  const load = () =>
    api
      .get("/products")
      .then((r) => setProducts(r.data))
      .catch(() => setMessage("Could not load products"));

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Delete failed");
    }
  };

  return (
    <main className="container page-section">
      <div className="d-flex justify-content-between align-items-end">
        <div>
          <p className="eyebrow">ADMIN / CATALOGUE</p>
          <h1 className="page-heading">
            Your products<span>.</span>
          </h1>
        </div>

        <Link className="btn btn-dark rounded-pill" to="/admin/products/new">
          + Add product
        </Link>
      </div>

      {message && (
        <div className="alert alert-light border mt-3">{message}</div>
      )}

      <div className="table-responsive admin-table-wrap mt-4">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>PRODUCT</th>
              <th>CATEGORY</th>
              <th>PRICE</th>
              <th>STOCK</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>
                  <div className="table-product">
                    <img
                      src={p.image}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/700x800/f0ece3/29483d?text=Apna+Bazaar";
                      }}
                    />
                    <strong>{p.name}</strong>
                  </div>
                </td>
                <td>{p.category}</td>
                <td>₹{p.price.toLocaleString("en-IN")}</td>
                <td>{p.stock}</td>
                <td>
                  <Link
                    className="table-action"
                    to={`/admin/products/${p._id}/edit`}
                  >
                    Edit
                  </Link>
                  <button
                    className="table-action danger"
                    onClick={() => remove(p._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {products.length === 0 && (
          <p className="p-4 text-muted mb-0">
            No products in your catalogue yet.
          </p>
        )}
      </div>
    </main>
  );
}
