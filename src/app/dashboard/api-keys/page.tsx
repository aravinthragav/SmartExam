"use client";

import { useState } from "react";

interface ApiKey {
    name: string;
    key: string;
    created: string;
    lastUsed: string;
    status: "Active" | "Revoked";
}

const apiKeys: ApiKey[] = [
    { name: "Production AI Grading", key: "sk-prod-****-****-****-7f3a", created: "Jan 15, 2026", lastUsed: "2 min ago", status: "Active" },
    { name: "Development Testing", key: "sk-dev-****-****-****-9b2e", created: "Feb 1, 2026", lastUsed: "3 days ago", status: "Active" },
    { name: "OCR Service", key: "ocr-****-****-****-4d1c", created: "Dec 20, 2025", lastUsed: "1 hour ago", status: "Active" },
    { name: "Legacy Integration", key: "sk-old-****-****-****-2a5f", created: "Nov 5, 2025", lastUsed: "30 days ago", status: "Revoked" },
];

export default function ApiKeysPage() {
    const [showCreate, setShowCreate] = useState(false);

    return (
        <div className="animate-fade-in" style={{ maxWidth: 900 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>API Keys</h1>
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                        Manage API keys for AI grading and third-party integrations
                    </p>
                </div>
                <button className="btn-primary" style={{ fontSize: 13 }} onClick={() => setShowCreate(!showCreate)}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: 6 }}>
                        <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Generate Key
                </button>
            </div>

            {/* Info Banner */}
            <div
                className="card"
                style={{
                    padding: 16,
                    marginBottom: 20,
                    borderLeft: "3px solid var(--info)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                }}
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "var(--info)", flexShrink: 0 }}>
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M10 6v4M10 13v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 2 }}>
                        Keep your API keys secure
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Never share API keys in public repositories, logs, or client-side code. Keys are encrypted at rest.
                    </div>
                </div>
            </div>

            {/* Create Key Form */}
            {showCreate && (
                <div className="card animate-fade-in" style={{ padding: 24, marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Create New API Key</h3>
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
                                Key Name
                            </label>
                            <input
                                type="text"
                                placeholder="e.g., Production Grading"
                                style={{
                                    width: "100%",
                                    padding: "10px 14px",
                                    background: "var(--bg-input)",
                                    border: "1px solid var(--border-subtle)",
                                    borderRadius: "var(--radius-sm)",
                                    color: "var(--text-primary)",
                                    fontSize: 13,
                                    fontFamily: "inherit",
                                    outline: "none",
                                }}
                            />
                        </div>
                        <button className="btn-primary" style={{ fontSize: 13, whiteSpace: "nowrap" }}>
                            Create
                        </button>
                        <button
                            onClick={() => setShowCreate(false)}
                            style={{
                                padding: "10px 16px",
                                border: "1px solid var(--border-subtle)",
                                borderRadius: "var(--radius-sm)",
                                background: "transparent",
                                color: "var(--text-secondary)",
                                cursor: "pointer",
                                fontSize: 13,
                                fontFamily: "inherit",
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Usage Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
                {[
                    { label: "Total Keys", value: "4", color: "var(--accent-primary)" },
                    { label: "Active Keys", value: "3", color: "var(--success)" },
                    { label: "API Calls Today", value: "1,247", color: "var(--warning)" },
                ].map((s) => (
                    <div key={s.label} className="card" style={{ padding: "16px 20px" }}>
                        <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Keys Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-card-hover)", borderBottom: "1px solid var(--border-subtle)" }}>
                            {["Name", "Key", "Created", "Last Used", "Status", "Actions"].map((h) => (
                                <th key={h} style={{ padding: "12px 16px", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textAlign: "left", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {apiKeys.map((key, i) => (
                            <tr
                                key={key.name}
                                style={{ borderBottom: i < apiKeys.length - 1 ? "1px solid var(--border-subtle)" : "none" }}
                            >
                                <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{key.name}</td>
                                <td style={{ padding: "14px 16px" }}>
                                    <code style={{ fontSize: 12, color: "var(--text-muted)", background: "var(--bg-input)", padding: "3px 8px", borderRadius: 4 }}>
                                        {key.key}
                                    </code>
                                </td>
                                <td style={{ padding: "14px 16px", fontSize: 12, color: "var(--text-muted)" }}>{key.created}</td>
                                <td style={{ padding: "14px 16px", fontSize: 12, color: "var(--text-muted)" }}>{key.lastUsed}</td>
                                <td style={{ padding: "14px 16px" }}>
                                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, background: key.status === "Active" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: key.status === "Active" ? "var(--success)" : "var(--error)" }}>
                                        {key.status}
                                    </span>
                                </td>
                                <td style={{ padding: "14px 16px" }}>
                                    <button style={{ padding: "4px 10px", fontSize: 12, border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, background: "transparent", color: "var(--error)", cursor: "pointer", fontFamily: "inherit" }}>
                                        {key.status === "Active" ? "Revoke" : "Delete"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
