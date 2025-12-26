import { useEffect, useMemo, useState } from "react";
import api from "../../api";

type LeadStatus = "new" | "contacted" | "converted" | "lost";

interface Lead {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  source?: string;
  message?: string;
  status: LeadStatus;
  createdAt: string;
}

interface AiState {
  loading: boolean;
  reply?: string;
  followup?: string;
  error?: string;
}

const statusOptions: LeadStatus[] = ["new", "contacted", "converted", "lost"];

export function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<LeadStatus | "all">("all");
  const [creating, setCreating] = useState(false);
  const [ai, setAi] = useState<AiState>({ loading: false });
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    source: "",
    message: "",
  });

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await api.get<Lead[]>("/api/leads");
        setLeads(res.data);
      } catch (err: any) {
        const msg = err?.response?.data?.message || "Failed to load leads.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const visibleLeads = useMemo(
    () =>
      filterStatus === "all"
        ? leads
        : leads.filter((l) => l.status === filterStatus),
    [leads, filterStatus]
  );

  const counts = useMemo(() => {
    const base = { new: 0, contacted: 0, converted: 0, lost: 0 };
    for (const l of leads) {
      base[l.status] += 1;
    }
    return base;
  }, [leads]);

  function resetForm() {
    setForm({
      name: "",
      email: "",
      phone: "",
      source: "",
      message: "",
    });
  }

  async function handleCreateLead(e: React.FormEvent) {
    e.preventDefault();
    try {
      setCreating(true);
      const payload = {
        ...form,
        phone: form.phone || undefined,
        source: form.source || undefined,
        message: form.message || undefined,
      };
      const res = await api.post<Lead>("/api/leads", payload);
      setLeads((prev) => [res.data, ...prev]);
      resetForm();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Failed to create lead. Please try again.";
      setError(msg);
    } finally {
      setCreating(false);
    }
  }

  async function updateLeadStatus(id: string, status: LeadStatus) {
    try {
      const res = await api.patch<Lead>(`/api/leads/${id}`, { status });
      setLeads((prev) => prev.map((l) => (l._id === id ? res.data : l)));
    } catch {
      // keep UI simple; in real app we'd show a toast
    }
  }

  async function callAi(
    lead: Lead,
    type: "auto-reply" | "followup"
  ): Promise<void> {
    setAi({ loading: true });
    setSelectedLeadId(lead._id);
    try {
      if (type === "auto-reply") {
        const res = await api.post<{ reply: string }>(
          `/api/leads/${lead._id}/auto-reply`
        );
        setAi({ loading: false, reply: res.data.reply });
      } else {
        const res = await api.post<{ suggestion: string }>(
          `/api/leads/${lead._id}/followup-suggestion`
        );
        setAi({ loading: false, followup: res.data.suggestion });
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "AI service is unavailable. Check your API key configuration.";
      setAi({ loading: false, error: msg });
    }
  }
  const selectedLead =
    leads.find((l) => l._id === selectedLeadId) || null;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Pipeline</div>
          <div className="page-subtitle">
            Capture, triage, and nurture leads – with AI helping on every touch.
          </div>
        </div>
        <div className="pill">
          <span className="pill-dot" />
          <span>{leads.length} total leads</span>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Lead pipeline</div>
              <div className="card-subtitle">
                Switch between stages and move deals forward.
              </div>
            </div>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                const el = document.getElementById("lead-form");
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              + New lead
            </button>
          </div>

          <div className="chip-group">
            <button
              className={`chip ${filterStatus === "all" ? "active" : ""}`}
              type="button"
              onClick={() => setFilterStatus("all")}
            >
              All ({leads.length})
            </button>
            {statusOptions.map((s) => (
              <button
                key={s}
                className={`chip ${filterStatus === s ? "active" : ""}`}
                type="button"
                onClick={() => setFilterStatus(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
              </button>
            ))}
          </div>

          <div className="mt-3">
            {loading ? (
              <div className="muted">Loading leads…</div>
            ) : error ? (
              <div className="error-text">{error}</div>
            ) : visibleLeads.length === 0 ? (
              <div className="muted">
                No leads in this stage yet. Add one with the button above.
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visibleLeads.map((lead) => (
                    <tr key={lead._id}>
                      <td>{lead.name}</td>
                      <td className="muted">{lead.email}</td>
                      <td className="muted">{lead.source || "–"}</td>
                      <td>
                        <span
                          className={`status-pill status-${lead.status}`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="muted">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          {statusOptions
                            .filter((s) => s !== lead.status)
                            .map((s) => (
                              <button
                                key={s}
                                className="btn-icon"
                                type="button"
                                title={`Mark as ${s}`}
                                onClick={() => updateLeadStatus(lead._id, s)}
                              >
                                {s[0].toUpperCase()}
                              </button>
                            ))}
                          <button
                            className="btn-icon"
                            type="button"
                            title="Use AI on this lead"
                            onClick={() => setSelectedLeadId(lead._id)}
                          >
                            ✨
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">AI assistant</div>
              <div className="card-subtitle">
                Generate a reply or follow-up based on the lead’s message.
              </div>
            </div>
            <span className="badge">Virtual SDR</span>
          </div>

          <div className="mt-2">
            <div className="field-label">Primary lead</div>
            <select
              className="select"
              value={selectedLead?._id || ""}
              onChange={(e) => setSelectedLeadId(e.target.value || null)}
            >
              {leads.length === 0 && <option value="">No leads yet</option>}
              {leads.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name} — {l.email}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              className="btn btn-primary"
              type="button"
              disabled={!selectedLead || ai.loading}
              onClick={() => selectedLead && callAi(selectedLead, "auto-reply")}
            >
              {ai.loading ? "Thinking…" : "Generate auto-reply"}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              disabled={!selectedLead || ai.loading}
              onClick={() =>
                selectedLead && callAi(selectedLead, "followup")
              }
            >
              Next follow-up idea
            </button>
          </div>

          <div className="mt-3 ai-panel">
            <div className="ai-panel-header">
              <span className="ai-tag">Lead context</span>
              <span className="muted" style={{ fontSize: "0.75rem" }}>
                We never send PII to the browser-side AI.
              </span>
            </div>
            {selectedLead ? (
              <div className="ai-output">
                <strong>{selectedLead.name}</strong> •{" "}
                {selectedLead.source || "Unspecified source"}
                <br />
                <span className="muted">
                  {selectedLead.message || "No message captured from this lead."}
                </span>
              </div>
            ) : (
              <div className="muted">
                Select a lead from the table to see AI suggestions.
              </div>
            )}
          </div>

          <div className="mt-3 ai-panel pill-warning">
            <div className="ai-panel-header">
              <span className="ai-tag">Suggested output</span>
            </div>
            <div className="ai-output">
              {ai.loading && <span>Generating…</span>}
              {!ai.loading && ai.error && <span>{ai.error}</span>}
              {!ai.loading && !ai.error && (ai.reply || ai.followup) && (
                <span>{ai.reply || ai.followup}</span>
              )}
              {!ai.loading && !ai.error && !ai.reply && !ai.followup && (
                <span className="muted">
                  Run an AI action to see suggested copy here. You can then paste it
                  into your CRM or email tool of choice.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-3" id="lead-form">
        <div className="card-header">
          <div>
            <div className="card-title">Capture a new lead</div>
            <div className="card-subtitle">
              Use this as a smart form or connect it to your own site later.
            </div>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleCreateLead}>
          <div className="field-row">
            <div>
              <div className="field-label">Name</div>
              <input
                className="input"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <div className="field-label">Email</div>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="field-row">
            <div>
              <div className="field-label">Phone (optional)</div>
              <input
                className="input"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </div>
            <div>
              <div className="field-label">Source</div>
              <input
                className="input"
                placeholder="Facebook Ads, Website form, Referral…"
                value={form.source}
                onChange={(e) =>
                  setForm((f) => ({ ...f, source: e.target.value }))
                }
              />
            </div>
          </div>

          <div>
            <div className="field-label">Lead message</div>
            <textarea
              className="textarea"
              placeholder="What is this lead interested in? Any context that helps the AI write better replies."
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
            />
          </div>

          <button
            className="btn btn-primary mt-3"
            type="submit"
            disabled={creating}
          >
            {creating ? "Saving…" : "Save lead"}
          </button>
        </form>
      </div>
    </div>
  );
}





