
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { CheckSquare, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: "",
    email: location.state?.email || "",
    password: ""
  });

  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    location.state?.registered
      ? "Account created successfully. Please log in."
      : ""
  );

  const [busy, setBusy] = useState(false);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    setBusy(true);

    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);

        navigate("/login", {
          replace: true,
          state: {
            registered: true,
            email: form.email
          }
        });
      } else {
        await login(form.email, form.password);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not connect to the server. Check that the backend is running."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-icon">
            <CheckSquare size={23} />
          </span>
          <b>TaskFlow</b>
        </div>

        <p className="eyebrow">YOUR WORK, IN ONE PLACE</p>

        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>

        <p className="muted">
          {isRegister
            ? "Sign up to start organising your tasks."
            : "Log in to continue to your workspace."}
        </p>

        {notice && <div className="success-msg">{notice}</div>}

        <form onSubmit={submit}>
          {isRegister && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your name"
                required
                minLength="2"
              />
            </label>
          )}

          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              placeholder="At least 6 characters"
              required
              minLength="6"
            />
          </label>

          {error && <div className="error-msg">{error}</div>}

          <button className="primary-btn full-btn" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : null}
            {isRegister ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "New to TaskFlow?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Log in" : "Create account"}
          </Link>
        </p>
      </div>

      <p className="auth-foot">
        WEEK 3 · FULL STACK INTEGRATION PROJECT
      </p>
    </div>
  );
}
