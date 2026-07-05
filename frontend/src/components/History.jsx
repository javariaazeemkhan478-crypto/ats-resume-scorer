import { useEffect, useState } from "react";
import axios from "axios";

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token"); // ✅ Token fetch karo
    axios.get("http://localhost:8001/api/history/", {
      headers: { Authorization: `Token ${token}` }, // ✅ Header mein bhejo
    })
      .then((res) => setHistory(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = (id) => {
    const link = document.createElement("a");
    link.href = `http://localhost:8001/api/download-report/${id}/`;
    link.download = `ats_report_${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="loading">Loading history...</div>;

  return (
    <div className="card">
      <h2>🕒 Scan History</h2>
      {history.length === 0 ? (
        <p style={{ color: "#64748b" }}>No scans yet. Analyze a resume to start!</p>
      ) : (
        history.map((item) => (
          <div key={item.id} className="history-item">
            <div>
              <div style={{ fontWeight: 600 }}>{item.resume_filename}</div>
              <div style={{ color: "#64748b", fontSize: "0.8rem" }}>
                {item.created_at?.slice(0, 19).replace('T', ' ')}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span className={`history-score ${item.ats_score >= 70 ? "score-high" : item.ats_score >= 40 ? "score-mid" : "score-low"}`}>
                {item.ats_score}%
              </span>
              <button className="download-btn" onClick={() => handleDownload(item.id)}>
                📥 PDF
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}