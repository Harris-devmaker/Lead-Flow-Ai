import { useEffect, useState } from "react";
import api from "../../api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface AnalyticsOverview {
  totalLeads: number;
  byStatus: { status: string; count: number }[];
  bySource: { source: string; count: number }[];
  conversionRate: number;
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await api.get<AnalyticsOverview>("/api/analytics/overview");
        setData(res.data);
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          "Failed to load analytics. Add some leads first.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">
            See which channels and stages are actually converting.
          </div>
        </div>
        <span className="badge">Live from MongoDB</span>
      </div>

      {loading && <div className="muted">Loading analytics…</div>}
      {error && !loading && <div className="error-text">{error}</div>}

      {data && !loading && !error && (
        <>
          <div className="analytics-grid">
            <div className="metric-card">
              <div className="metric-label">Total leads</div>
              <div className="metric-value">{data.totalLeads}</div>
              <div className="metric-trend">
                AI can help you respond to each of them in seconds.
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Conversion rate</div>
              <div className="metric-value">
                {data.conversionRate.toFixed(1)}%
              </div>
              <div className="metric-trend">
                Aim for 20–30% on qualified, warm leads.
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Top source</div>
              <div className="metric-value">
                {data.bySource[0]?.source || "No data"}
              </div>
              <div className="metric-trend">
                {data.bySource[0]
                  ? `${data.bySource[0].count} leads this period`
                  : "Start capturing sources on new leads."}
              </div>
            </div>
          </div>

          <div className="chart-card">
            <div className="flex-between">
              <div>
                <div className="card-title">Leads by status</div>
                <div className="card-subtitle">
                  Track where leads are getting stuck in your pipeline.
                </div>
              </div>
              <span className="badge">Pipeline health</span>
            </div>

            <div style={{ width: "100%", height: 260, marginTop: 12 }}>
              <ResponsiveContainer>
                <BarChart data={data.byStatus}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.3)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="status"
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#020617",
                      borderRadius: 12,
                      border: "1px solid rgba(148,163,184,0.4)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="count"
                    radius={[6, 6, 0, 0]}
                    fill="url(#statusGradient)"
                  />
                  <defs>
                    <linearGradient
                      id="statusGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}









