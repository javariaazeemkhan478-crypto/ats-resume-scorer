import { useState, useRef } from "react";
import axios from "axios";

export default function UploadForm({ onResult }) {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleSubmit = async () => {
    if (!file || !jd.trim()) {
      setError("Please upload a PDF and paste a job description.");
      return;
    }
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", jd);

    try {
      const token = localStorage.getItem("token"); // ✅ Token fetch karo
      const res = await axios.post("http://localhost:8001/api/analyze-resume/", formData, {
        headers: { Authorization: `Token ${token}` }, // ✅ Header mein bhejo
      });
      onResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>📄 Upload Resume & Job Description</h2>
      {error && <div className="error">{error}</div>}

      <div
        className={`upload-area ${file ? "active" : ""}`}
        onClick={() => inputRef.current.click()}
      >
        <input
          type="file"
          accept=".pdf"
          ref={inputRef}
          onChange={(e) => setFile(e.target.files[0])}
        />
        <div className="upload-icon">📁</div>
        {file ? (
          <p className="filename">✅ {file.name}</p>
        ) : (
          <p>Click to upload your Resume (PDF only)</p>
        )}
      </div>

      <textarea
        placeholder="Paste the Job Description here..."
        value={jd}
        onChange={(e) => setJd(e.target.value)}
      />

      <button className="btn" onClick={handleSubmit} disabled={loading} style={{ marginTop: "1rem" }}>
        {loading ? "⏳ Analyzing..." : "🚀 Analyze Resume"}
      </button>
    </div>
  );
}