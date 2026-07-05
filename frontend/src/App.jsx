import { useState, useEffect } from "react";
import UploadForm from "./components/UploadForm";
import ScoreCard from "./components/ScoreCard";
import History from "./components/History";
import Auth from "./components/Auth";
import "./index.css";

export default function App() {
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("analyze");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("username");
    if (savedUser) setUser(savedUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUser(null);
    setResult(null);
  };

  if (!user) {
    return <Auth onLogin={(username) => setUser(username)} />;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🎯 ATS Resume Scorer</h1>
        <p>Upload your resume and paste a job description to get your ATS match score</p>
        <div style={{ marginTop: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
          <span style={{ color: "#4ade80", fontSize: "0.9rem" }}>👋 Welcome, <strong>{user}</strong>!</span>
          <button
            onClick={handleLogout}
            style={{
              padding: "0.3rem 1rem",
              background: "#450a0a",
              color: "#f87171",
              border: "1px solid #f87171",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.8rem",
              fontWeight: "600"
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "analyze" ? "active" : ""}`} onClick={() => setTab("analyze")}>
          Analyze Resume
        </button>
        <button className={`tab ${tab === "history" ? "active" : ""}`} onClick={() => setTab("history")}>
          Score History
        </button>
      </div>

      {tab === "analyze" && (
        <>
          <UploadForm onResult={(data) => setResult(data)} />
          {result && <ScoreCard data={result} />}
        </>
      )}

      {tab === "history" && <History />}
    </div>
  );
}