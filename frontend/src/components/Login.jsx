import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../style/auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  /* 🔐 Check if already logged in */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:3200/verify-token", {
          credentials: "include",
        });

        const data = await res.json();
        if (data.authenticated) {
          navigate("/");
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:3200/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // ⭐ IMPORTANT
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // ✅ Login success → redirect
      navigate("/");
    } catch (err) {
  console.error("LOGIN FAILED:", err);
  setError("Login failed. Check console.");
}

  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleLogin}>
        <h2>Login</h2>

        {error && <p className="error-text">{error}</p>}

        <label>Email</label>
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>

        <p className="auth-link">
          Don’t have an account? <Link to="/signup">Signup</Link>
        </p>
      </form>
    </div>
  );
}
