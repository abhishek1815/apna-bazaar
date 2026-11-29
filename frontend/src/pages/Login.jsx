import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(form.email, form.password);
      navigate(user.role === "admin" ? "/admin" : "/products");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const demo = async () => {
    setForm({ email: "admin@apnabazaar.com", password: "Admin@123" });
    setError("");
    setLoading(true);

    try {
      await login("admin@apnabazaar.com", "Admin@123");
      navigate("/admin");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Demo login failed. Run the seed command first.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <div className="auth-visual">
        <span className="auth-kicker"></span>

        <div>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>
            Good things
            <br />
            <em>are waiting.</em>
          </h2>
          <p>Come back to the pieces that make your everyday.</p>
        </div>

        <span className="auth-foot">A LITTLE MORE INTENTION, EVERY DAY.</span>
      </div>

      <div className="auth-form-side">
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow"></p>
          <h1>
            Log in<span>.</span>
          </h1>
          <p className="muted-copy">Pick up right where you left off.</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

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
            value={form.password}
            onChange={change}
            required
            placeholder="Enter your password"
          />

          <button
            className="btn btn-dark w-100 rounded-pill auth-submit"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Log in"}
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="btn demo-login-btn w-100 rounded-pill"
            onClick={demo}
            disabled={loading}
          >
            <i className="bi bi-shield-lock me-2" /> Teacher / Admin demo login
          </button>

          <p className="auth-switch">
            New around here? <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
