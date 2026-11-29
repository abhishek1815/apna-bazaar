import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";

const blank = {
  name: "",
  description: "",
  price: "",
  category: "Home",
  stock: "",
  image: "",
};

export default function ProductForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (edit) {
      api
        .get(`/products/${id}`)
        .then((r) =>
          setForm({
            ...r.data,
            price: String(r.data.price),
            stock: String(r.data.stock),
          }),
        )
        .catch(() => setError("Product not found"));
    }
  }, [id]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      stock: Number(form.stock),
      image: form.image.trim(),
    };

    try {
      if (edit) {
        await api.put(`/products/${id}`, data);
      } else {
        await api.post("/products", data);
      }

      navigate("/admin/products");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container page-section form-page">
      <Link className="back-link" to="/admin/products">
        <i className="bi bi-arrow-left" /> Back to products
      </Link>

      <p className="eyebrow mt-4">ADMIN / CATALOGUE</p>
      <h1 className="page-heading">
        {edit ? "Edit this piece" : "Add a new piece"}
        <span>.</span>
      </h1>

      <form className="product-form" onSubmit={submit}>
        {error && <div className="alert alert-danger">{error}</div>}

        <label>Product name</label>
        <input
          className="form-control"
          name="name"
          value={form.name}
          onChange={change}
          required
        />

        <label>Description</label>
        <textarea
          className="form-control"
          rows="4"
          name="description"
          value={form.description}
          onChange={change}
          required
        />

        <div className="row">
          <div className="col-md-6">
            <label>Price (₹)</label>
            <input
              className="form-control"
              type="number"
              min="1"
              name="price"
              value={form.price}
              onChange={change}
              required
            />
          </div>

          <div className="col-md-6">
            <label>Stock quantity</label>
            <input
              className="form-control"
              type="number"
              min="0"
              name="stock"
              value={form.stock}
              onChange={change}
              required
            />
          </div>
        </div>

        <label>Category</label>
        <select
          className="form-select"
          name="category"
          value={form.category}
          onChange={change}
        >
          <option>Home</option>
          <option>Accessories</option>
          <option>Stationery</option>
          <option>Lifestyle</option>
        </select>

        <label>Image URL</label>
        <input
          className="form-control"
          type="url"
          name="image"
          value={form.image}
          onChange={change}
          required
          placeholder="https://..."
        />

        <button
          className="btn btn-dark rounded-pill px-5 mt-4"
          disabled={loading}
        >
          {loading ? "Saving..." : edit ? "Save changes" : "Add product"}
        </button>
      </form>
    </main>
  );
}
