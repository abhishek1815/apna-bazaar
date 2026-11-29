import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(form);
      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <div className="auth-visual signup-visual">
        <span className="auth-kicker"></span>

        <div>
          <p className="eyebrow">A GOOD PLACE TO BEGIN</p>
          <h2>
            Find your
            <br />
            <em>everyday kind.</em>
          </h2>
          <p>Thoughtful things, and a little space to enjoy them.</p>
        </div>

        <span className="auth-foot">MADE FOR THE EVERYDAY.</span>
      </div>

      <div className="auth-form-side">
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow">JOIN THE COMMUNITY</p>
          <h1>
            Create account<span>.</span>
          </h1>
          <p className="muted-copy">A few details and you're all set.</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <label>Your name</label>
          <input
            className="form-control"
            name="name"
            value={form.name}
            onChange={change}
            required
            placeholder="Full name"
          />

          <label>Email address</label>
          <input
            className="form-control"
            type="email"
            name="email"
            value={form.email}
            onChange={change}
            required
            placeholder="you@example.com"
          />

          <label>Password</label>
          <input
            className="form-control"
            type="password"
            name="password"
            minLength="6"
            value={form.password}
            onChange={change}
            required
            placeholder="At least 6 characters"
          />

          <button
            className="btn btn-dark w-100 rounded-pill auth-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create my account"}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
