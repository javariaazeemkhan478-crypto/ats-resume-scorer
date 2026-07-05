export default function ScoreCard({ data }) {
  if (!data) return null;

  const score = data.ats_score;
  const scoreClass = score >= 70 ? "score-high" : score >= 40 ? "score-mid" : "score-low";

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = `http://localhost:8001/api/download-report/${data.id}/`;
    link.download = `ats_report_${data.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card">
      <h2>📊 ATS Analysis Result</h2>

      <div className={`score-circle ${scoreClass}`}>
        <span className="score-num">{score}%</span>
        <span className="score-label">ATS Score</span>
      </div>

      {data.eligibility && (
        <div style={{
          textAlign: 'center',
          padding: '1rem',
          borderRadius: '8px',
          background: score >= 60 ? '#14532d' : score >= 40 ? '#451a03' : '#450a0a',
          color: score >= 60 ? '#4ade80' : score >= 40 ? '#fbbf24' : '#f87171',
          fontWeight: '800',
          fontSize: '1.1rem',
          marginBottom: '1rem'
        }}>
          {data.eligibility}
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1, background: '#0f172a', padding: '0.8rem', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ color: '#64748b', fontSize: '0.8rem' }}>TF-IDF Score</div>
          <div style={{ color: '#38bdf8', fontWeight: '800', fontSize: '1.2rem' }}>{data.tfidf_score}%</div>
        </div>
        <div style={{ flex: 1, background: '#0f172a', padding: '0.8rem', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Keyword Score</div>
          <div style={{ color: '#a78bfa', fontWeight: '800', fontSize: '1.2rem' }}>{data.keyword_score}%</div>
        </div>
      </div>

      <div className="skills-grid">
        <div>
          <h2>✅ Matched Skills ({data.matched_skills?.length})</h2>
          <div>
            {data.matched_skills?.length > 0
              ? data.matched_skills.map((s) => (
                  <span key={s} className="skill-tag skill-matched">{s}</span>
                ))
              : <span style={{ color: "#64748b" }}>None found</span>}
          </div>
        </div>
        <div>
          <h2>❌ Missing Skills ({data.missing_skills?.length})</h2>
          <div>
            {data.missing_skills?.length > 0
              ? data.missing_skills.map((s) => (
                  <span key={s} className="skill-tag skill-missing">{s}</span>
                ))
              : <span style={{ color: "#4ade80" }}>All skills matched!</span>}
          </div>
        </div>
      </div>

      <div style={{ marginTop: "1rem" }}>
        <h2>💡 Suggestions</h2>
        {data.suggestions?.map((s, i) => (
          <div key={i} className="suggestion-item">
            <span>→</span> {s}
          </div>
        ))}
      </div>

      <button className="btn" onClick={handleDownload} style={{ marginTop: "1.2rem", background: "#1d4ed8" }}>
        📥 Download PDF Report
      </button>
    </div>
  );
}