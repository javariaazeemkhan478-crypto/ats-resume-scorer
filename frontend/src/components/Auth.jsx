import { useState } from "react";
import axios from "axios";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username || !password) {
      setError("Username and password is required");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const url = isLogin
        ? "http://localhost:8001/api/login/"
        : "http://localhost:8001/api/register/";

      const data = isLogin
        ? { username, password }
        : { username, password, email };

      const res = await axios.post(url, data);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.username);
      onLogin(res.data.username);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#0f172a"
    }}>
      <div style={{
        background: "#1e293b",
        border: "1px solid #334155",
        borderRadius: "16px",
        padding: "2.5rem",
        width: "100%",
        maxWidth: "400px",
      }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2.5rem" }}>🎯</div>
          <h1 style={{ color: "#38bdf8", fontSize: "1.8rem", fontWeight: "800", margin: "0.5rem 0" }}>
            ATS Resume Scorer
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            {isLogin ? "Login to your account" : "Create a new account"}
          </p>
        </div>

        {error && (
          <div style={{
            background: "#450a0a",
            color: "#f87171",
            padding: "0.8rem",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontSize: "0.88rem"
          }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ color: "#94a3b8", fontSize: "0.85rem", display: "block", marginBottom: "0.4rem" }}>
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            style={{
              width: "100%",
              padding: "0.8rem 1rem",
              background: "#0f172a",
              border: "1px solid #334155",
              borderRadius: "8px",
              color: "#e2e8f0",
              fontSize: "0.95rem",
              outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        {!isLogin && (
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ color: "#94a3b8", fontSize: "0.85rem", display: "block", marginBottom: "0.4rem" }}>
              Email (optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              style={{
                width: "100%",
                padding: "0.8rem 1rem",
                background: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#e2e8f0",
                fontSize: "0.95rem",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>
        )}

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ color: "#94a3b8", fontSize: "0.85rem", display: "block", marginBottom: "0.4rem" }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            style={{
              width: "100%",
              padding: "0.8rem 1rem",
              background: "#0f172a",
              border: "1px solid #334155",
              borderRadius: "8px",
              color: "#e2e8f0",
              fontSize: "0.95rem",
              outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%",
            padding: "0.9rem",
            background: loading ? "#334155" : "#0ea5e9",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "1rem",
            fontWeight: "700",
            cursor: loading ? "not-allowed" : "pointer",
            marginBottom: "1rem"
          }}
        >
          {loading ? "⏳ Please wait..." : isLogin ? "🚀 Login" : "✅ Register"}
        </button>

        <p style={{ textAlign: "center", color: "#64748b", fontSize: "0.88rem" }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            style={{ color: "#38bdf8", cursor: "pointer", fontWeight: "600" }}
          >
            {isLogin ? "Register" : "Login "}
          </span>
        </p>
      </div>
    </div>
  );
}