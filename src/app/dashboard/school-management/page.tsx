"use client";

import { useState } from "react";

const departments = [
    { name: "Mathematics", teachers: 5, students: 120, exams: 8, head: "Dr. Sharma" },
    { name: "Physics", teachers: 4, students: 98, exams: 6, head: "Dr. Patel" },
    { name: "Chemistry", teachers: 3, students: 105, exams: 7, head: "Prof. Gupta" },
    { name: "Biology", teachers: 4, students: 88, exams: 5, head: "Dr. Reddy" },
    { name: "English", teachers: 6, students: 150, exams: 4, head: "Mrs. Iyer" },
    { name: "Computer Science", teachers: 3, students: 72, exams: 6, head: "Mr. Kumar" },
];

const classes = [
    { name: "Class 10A", students: 32, section: "Science", teacher: "Dr. Sharma" },
    { name: "Class 10B", students: 30, section: "Science", teacher: "Dr. Patel" },
    { name: "Class 11A", students: 28, section: "Commerce", teacher: "Mrs. Iyer" },
    { name: "Class 11B", students: 35, section: "Science", teacher: "Prof. Gupta" },
    { name: "Class 12A", students: 25, section: "Science", teacher: "Dr. Reddy" },
    { name: "Class 12B", students: 30, section: "Arts", teacher: "Mr. Kumar" },
];

export default function SchoolManagementPage() {
    const [activeTab, setActiveTab] = useState<"departments" | "classes">("departments");

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                        School Management
                    </h1>
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                        Manage departments, classes, and academic structure
                    </p>
                </div>
                <button className="btn-primary" style={{ fontSize: 13 }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: 6 }}>
                        <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Add {activeTab === "departments" ? "Department" : "Class"}
                </button>
            </div>

            {/* Tabs */}
            <div
                style={{
                    display: "flex",
                    gap: 0,
                    background: "var(--bg-input)",
                    borderRadius: "var(--radius-sm)",
                    padding: 4,
                    marginBottom: 20,
                    width: "fit-content",
                }}
            >
                {(["departments", "classes"] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            padding: "8px 20px",
                            borderRadius: 6,
                            border: "none",
                            background: activeTab === tab ? "var(--accent-primary)" : "transparent",
                            color: activeTab === tab ? "white" : "var(--text-muted)",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 600,
                            transition: "all var(--transition-fast)",
                            fontFamily: "inherit",
                            textTransform: "capitalize",
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Summary Cards */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 12,
                    marginBottom: 20,
                }}
            >
                {[
                    { label: "Departments", value: "6", color: "var(--accent-primary)" },
                    { label: "Total Teachers", value: "25", color: "var(--success)" },
                    { label: "Total Students", value: "633", color: "var(--warning)" },
                    { label: "Active Classes", value: "18", color: "var(--info)" },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="card"
                        style={{ padding: "16px 20px" }}
                    >
                        <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>
                            {stat.value}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                            {stat.label}
                        </div>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr
                            style={{
                                background: "var(--bg-card-hover)",
                                borderBottom: "1px solid var(--border-subtle)",
                            }}
                        >
                            {activeTab === "departments"
                                ? ["Department", "Head", "Teachers", "Students", "Exams", "Actions"].map((h) => (
                                    <th
                                        key={h}
                                        style={{
                                            padding: "12px 16px",
                                            fontSize: 12,
                                            fontWeight: 600,
                                            color: "var(--text-muted)",
                                            textAlign: "left",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.05em",
                                        }}
                                    >
                                        {h}
                                    </th>
                                ))
                                : ["Class", "Section", "Teacher", "Students", "Actions"].map((h) => (
                                    <th
                                        key={h}
                                        style={{
                                            padding: "12px 16px",
                                            fontSize: 12,
                                            fontWeight: 600,
                                            color: "var(--text-muted)",
                                            textAlign: "left",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.05em",
                                        }}
                                    >
                                        {h}
                                    </th>
                                ))}
                        </tr>
                    </thead>
                    <tbody>
                        {activeTab === "departments"
                            ? departments.map((dept, i) => (
                                <tr
                                    key={dept.name}
                                    style={{
                                        borderBottom: i < departments.length - 1 ? "1px solid var(--border-subtle)" : "none",
                                        transition: "background var(--transition-fast)",
                                        cursor: "pointer",
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                >
                                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{dept.name}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{dept.head}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{dept.teachers}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{dept.students}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{dept.exams}</td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <button
                                            style={{
                                                padding: "4px 12px",
                                                fontSize: 12,
                                                border: "1px solid var(--border-subtle)",
                                                borderRadius: 6,
                                                background: "transparent",
                                                color: "var(--accent-primary)",
                                                cursor: "pointer",
                                                fontFamily: "inherit",
                                            }}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))
                            : classes.map((cls, i) => (
                                <tr
                                    key={cls.name}
                                    style={{
                                        borderBottom: i < classes.length - 1 ? "1px solid var(--border-subtle)" : "none",
                                        transition: "background var(--transition-fast)",
                                        cursor: "pointer",
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                >
                                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{cls.name}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{cls.section}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{cls.teacher}</td>
                                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{cls.students}</td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <button
                                            style={{
                                                padding: "4px 12px",
                                                fontSize: 12,
                                                border: "1px solid var(--border-subtle)",
                                                borderRadius: 6,
                                                background: "transparent",
                                                color: "var(--accent-primary)",
                                                cursor: "pointer",
                                                fontFamily: "inherit",
                                            }}
                                        >
                                            Edit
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
