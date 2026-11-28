import { useEffect, useState } from "react";
import {
  ShieldAlert,
  FileWarning,
  ShieldCheck,
  TrendingUp
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Reports() {
  const [data, setData] = useState({
    totalAnalyses: 0,
    highRiskCases: 0,
    scamDetected: 0,
    safeAnalyses: 0,
    riskDistribution: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchReports() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login to view your reports.");
        }

        const response = await fetch(`${API_BASE}/api/reports`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load reports.");
        }

        if (active) setData(result);
      } catch (err) {
        if (active) setError(err.message || "Unable to load reports.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchReports();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    [ShieldAlert, "High Risk Cases", data.highRiskCases],
    [FileWarning, "Total Analyses", data.totalAnalyses],
    [ShieldCheck, "Scams Detected", data.scamDetected],
    [TrendingUp, "Safe Analyses", data.safeAnalyses]
  ];

  if (loading) {
    return (
      <div className="page-title">
        <div>
          <h1>Reports</h1>
          <p>Loading your personal reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-title">
        <div>
          <h1>Reports</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-title">
        <div>
          <h1>My Reports</h1>
          <p>Overview of suspicious activity detected in your account.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map(([Icon, title, value]) => (
          <div className="stat-card" key={title}>
            <div className="stat-icon">
              <Icon size={20} />
            </div>
            <span>{title}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <section className="card report-panel">
        <h2>My Risk Distribution</h2>

        {data.totalAnalyses === 0 ? (
          <div style={{ textAlign: "center", padding: "35px 10px" }}>
            <ShieldCheck size={38} color="#10B981" />
            <h3>No Reports Yet</h3>
            <p>
              You haven't scanned any messages yet. Your personal reports
              will appear here after your first scan.
            </p>
          </div>
        ) : (
          <div className="bars">
            {data.riskDistribution.map(item => (
              <div key={item.level}>
                <span>{item.level}</span>
                <i
                  style={{
                    width: `${item.percentage}%`,
                    minWidth: item.count > 0 ? "4px" : "0"
                  }}
                />
                <b>{item.percentage}%</b>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
