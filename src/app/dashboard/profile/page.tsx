"use client";

import { useState, useEffect } from "react";

export default function ProfilePage() {
    const [userName, setUserName] = useState("Admin User");
    const [userRole, setUserRole] = useState("admin");

    useEffect(() => {
        const name = localStorage.getItem("userName");
        const role = localStorage.getItem("userRole");
        if (name) setUserName(name);
        if (role) setUserRole(role);
    }, []);

    const stats = [
        { label: "Exams Created", value: "24", color: "var(--accent-primary)" },
        { label: "Papers Graded", value: "1,248", color: "var(--success)" },
        { label: "Avg. Score", value: "72.4%", color: "var(--warning)" },
        { label: "AI Accuracy", value: "94.2%", color: "var(--info)" },
    ];

    const recentActivity = [
        { action: "Graded Physics Midterm", time: "2 hours ago", type: "grading" },
        { action: "Created Chemistry Quiz", time: "5 hours ago", type: "exam" },
        { action: "Updated marking scheme for Biology", time: "1 day ago", type: "scheme" },
        { action: "Reviewed flagged papers — Math Final", time: "2 days ago", type: "review" },
        { action: "Added new faculty member", time: "3 days ago", type: "admin" },
    ];

    return (
        <div className="animate-fade-in" style={{ maxWidth: 900 }}>
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    My Profile
                </h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    View and manage your account details
                </p>
            </div>

            {/* Profile Card */}
            <div
                className="card"
                style={{
                    padding: 32,
                    marginBottom: 20,
                    display: "flex",
                    gap: 24,
                    alignItems: "center",
                }}
            >
                <div
                    style={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        background: "var(--accent-gradient)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 28,
                        fontWeight: 800,
                        color: "white",
                        flexShrink: 0,
                    }}
                >
                    {userName.split(" ").map((n) => n[0]).join("")}
                </div>
                <div style={{ flex: 1 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
                        {userName}
                    </h2>
                    <div
                        style={{
                            fontSize: 13,
                            color: "var(--text-muted)",
                            marginBottom: 12,
                        }}
                    >
                        {userRole === "admin" ? "Administrator" : "Faculty"} •{" "}
                        {userRole === "admin" ? "admin@edu.com" : "faculty@edu.com"}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <span
                            style={{
                                fontSize: 11,
                                padding: "4px 10px",
                                borderRadius: 20,
                                background: "rgba(99, 102, 241, 0.15)",
                                color: "var(--accent-primary-hover)",
                                fontWeight: 600,
                            }}
                        >
                            {userRole === "admin" ? "Super Admin" : "Faculty"}
                        </span>
                        <span
                            style={{
                                fontSize: 11,
                                padding: "4px 10px",
                                borderRadius: 20,
                                background: "rgba(16, 185, 129, 0.15)",
                                color: "var(--success)",
                                fontWeight: 600,
                            }}
                        >
                            Active
                        </span>
                    </div>
                </div>
                <button className="btn-primary" style={{ fontSize: 13 }}>
                    Edit Profile
                </button>
            </div>

            {/* Stats Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 12,
                    marginBottom: 20,
                }}
            >
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="card"
                        style={{ padding: "20px 16px", textAlign: "center" }}
                    >
                        <div
                            style={{
                                fontSize: 26,
                                fontWeight: 800,
                                color: stat.color,
                                marginBottom: 4,
                            }}
                        >
                            {stat.value}
                        </div>
                        <div
                            style={{
                                fontSize: 12,
                                color: "var(--text-muted)",
                                fontWeight: 500,
                            }}
                        >
                            {stat.label}
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="card" style={{ padding: 24 }}>
                <h3
                    style={{
                        fontSize: 16,
                        fontWeight: 600,
                        marginBottom: 16,
                    }}
                >
                    Recent Activity
                </h3>
                {recentActivity.map((item, i) => (
                    <div
                        key={i}
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "12px 0",
                            borderBottom:
                                i < recentActivity.length - 1
                                    ? "1px solid var(--border-subtle)"
                                    : "none",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    background:
                                        item.type === "grading"
                                            ? "var(--success)"
                                            : item.type === "exam"
                                                ? "var(--accent-primary)"
                                                : item.type === "review"
                                                    ? "var(--warning)"
                                                    : "var(--info)",
                                }}
                            />
                            <span style={{ fontSize: 13, color: "var(--text-primary)" }}>
                                {item.action}
                            </span>
                        </div>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {item.time}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
