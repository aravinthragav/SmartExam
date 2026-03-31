"use client";

import { useState } from "react";

const logs = [
    { user: "Admin", action: "Updated AI grading strictness to 75%", category: "Settings", time: "2 min ago", severity: "info" },
    { user: "Dr. Sharma", action: "Created new exam: Physics Midterm 2026", category: "Exam", time: "15 min ago", severity: "info" },
    { user: "System", action: "Auto-graded 32 papers for Class 10A Physics", category: "Grading", time: "1 hour ago", severity: "success" },
    { user: "Prof. Gupta", action: "Manually reviewed 3 flagged Chemistry papers", category: "Review", time: "2 hours ago", severity: "info" },
    { user: "Admin", action: "Revoked API key: Legacy Integration", category: "Security", time: "3 hours ago", severity: "warning" },
    { user: "System", action: "OCR confidence below threshold on 5 papers", category: "Alert", time: "5 hours ago", severity: "warning" },
    { user: "Admin", action: "Added new user: Mrs. Iyer (Faculty)", category: "User", time: "1 day ago", severity: "info" },
    { user: "System", action: "Failed grading job — retry scheduled", category: "Error", time: "1 day ago", severity: "error" },
    { user: "Dr. Patel", action: "Exported analytics report for November", category: "Report", time: "2 days ago", severity: "info" },
    { user: "Admin", action: "Changed subscription plan to Enterprise", category: "Billing", time: "3 days ago", severity: "info" },
];

export default function AuditLogsPage() {
    const [filter, setFilter] = useState("All");

    const categories = ["All", "Settings", "Exam", "Grading", "Review", "Security", "Alert", "User", "Error", "Report", "Billing"];

    const filtered = filter === "All" ? logs : logs.filter((l) => l.category === filter);

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000 }}>
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Audit Logs</h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Track all system events, user actions, and configuration changes
                </p>
            </div>

            {/* Filter Bar */}
            <div className="card" style={{ padding: 12, marginBottom: 20, display: "flex", gap: 6, flexWrap: "wrap" }}>
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        style={{
                            padding: "6px 14px",
                            borderRadius: 20,
                            border: "none",
                            background: filter === cat ? "var(--accent-primary)" : "var(--bg-input)",
                            color: filter === cat ? "white" : "var(--text-muted)",
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 600,
                            transition: "all var(--transition-fast)",
                            fontFamily: "inherit",
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Logs */}
            <div className="card" style={{ overflow: "hidden" }}>
                {filtered.map((log, i) => (
                    <div
                        key={i}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 14,
                            padding: "14px 20px",
                            borderBottom: i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none",
                            transition: "background var(--transition-fast)",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                        {/* Severity Indicator */}
                        <div
                            style={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                flexShrink: 0,
                                background:
                                    log.severity === "success"
                                        ? "var(--success)"
                                        : log.severity === "warning"
                                            ? "var(--warning)"
                                            : log.severity === "error"
                                                ? "var(--error)"
                                                : "var(--info)",
                            }}
                        />
                        {/* Content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: "var(--text-primary)" }}>
                                <span style={{ fontWeight: 600 }}>{log.user}</span>{" "}
                                <span style={{ color: "var(--text-secondary)" }}>{log.action}</span>
                            </div>
                        </div>
                        {/* Category */}
                        <span
                            style={{
                                fontSize: 11,
                                padding: "3px 10px",
                                borderRadius: 20,
                                background: "var(--bg-input)",
                                color: "var(--text-muted)",
                                fontWeight: 600,
                                flexShrink: 0,
                            }}
                        >
                            {log.category}
                        </span>
                        {/* Time */}
                        <span style={{ fontSize: 12, color: "var(--text-muted)", flexShrink: 0, minWidth: 80, textAlign: "right" }}>
                            {log.time}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
