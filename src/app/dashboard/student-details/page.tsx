"use client";

import { useState, useEffect } from "react";
import { getStudents, addStudent, updateStudent, removeStudent, StudentRecord } from "@/lib/studentStore";

function ScoreBadge({ score }: { score: number }) {
    const color = score >= 90 ? "var(--success)" : score >= 75 ? "var(--accent-primary)" : score >= 60 ? "var(--warning)" : "var(--error)";
    return (
        <span style={{ fontSize: 12, fontWeight: 700, color, background: `${color}20`, padding: "3px 10px", borderRadius: 20 }}>
            {score}%
        </span>
    );
}

export default function StudentDetailsPage() {
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [search, setSearch] = useState("");
    const [classFilter, setClassFilter] = useState("All");
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState("");
    const [userRole, setUserRole] = useState<string | null>(null);
    const [facultyAssignments, setFacultyAssignments] = useState<{ class: string, section: string }[]>([]);

    // Form fields
    const [formName, setFormName] = useState("");
    const [formRoll, setFormRoll] = useState("");
    const [formClass, setFormClass] = useState("");
    const [formSection, setFormSection] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formPhone, setFormPhone] = useState("");
    const [formScore, setFormScore] = useState("");

    useEffect(() => {
        const load = async () => {
            const data = await getStudents();
            setStudents(data);
        };
        load();
        const role = localStorage.getItem("userRole");
        setUserRole(role);
        if (role === "faculty") {
            const assignmentsStr = localStorage.getItem("facultyAssignments");
            if (assignmentsStr) {
                try {
                    const assignments = JSON.parse(assignmentsStr);
                    setFacultyAssignments(assignments);
                    if (assignments.length > 0) setClassFilter(assignments[0].class);
                } catch (e) {
                    console.error("Failed to parse faculty assignments", e);
                }
            }
        }
    }, []);

    const reload = async () => setStudents(await getStudents());

    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(""), 5000);
    };

    const classes = ["All", ...Array.from(new Set(students.map((s) => s.class))).sort()];

    const filtered = students.filter((s) => {
        const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.rollNo.includes(search) || s.email.toLowerCase().includes(search.toLowerCase());

        let matchClass = classFilter === "All" || s.class === classFilter;
        let matchSection = true;

        const isAssigned = userRole !== "faculty" || facultyAssignments.some(a => a.class === s.class && a.section === s.section);
        return matchSearch && matchClass && isAssigned;
    });

    const activeCount = students.filter((s) => s.status === "Active").length;
    const avgScore = students.length > 0 ? Math.round(students.reduce((sum, s) => sum + s.avgScore, 0) / students.length) : 0;

    const resetForm = () => {
        setFormName(""); setFormRoll(""); setFormClass(""); setFormSection("");
        setFormEmail(""); setFormPhone(""); setFormScore("");
    };

    const handleAdd = async () => {
        if (!formName || !formRoll || !formEmail) return;
        await addStudent({
            name: formName, rollNo: formRoll, class: formClass || "10", section: formSection || "A",
            academicYear: "2025-2026", parentName: "N/A",
            email: formEmail, phone: formPhone, status: "Active",
            avgScore: formScore ? parseInt(formScore) : 0,
        });
        await reload(); resetForm(); setShowAddForm(false);
        showSuccess(`Student "${formName}" added successfully!`);
    };

    const startEdit = (s: StudentRecord) => {
        setEditingId(s.id);
        setFormName(s.name); setFormRoll(s.rollNo); setFormClass(s.class);
        setFormSection(s.section); setFormEmail(s.email); setFormPhone(s.phone);
        setFormScore(s.avgScore.toString());
    };

    const handleSaveEdit = async () => {
        if (!editingId) return;
        await updateStudent(editingId, {
            name: formName, rollNo: formRoll, class: formClass, section: formSection,
            email: formEmail, phone: formPhone, avgScore: parseInt(formScore) || 0,
        });
        await reload(); resetForm(); setEditingId(null);
        showSuccess(`Student "${formName}" updated successfully!`);
    };

    const handleRemove = async (id: string, name: string) => {
        await removeStudent(id);
        await reload(); setConfirmDeleteId(null);
        showSuccess(`"${name}" has been removed from the database.`);
    };

    const inputStyle = { width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13 as const, fontFamily: "inherit" as const, outline: "none" as const };

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1100 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Student Details</h1>
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>View and manage the student database</p>
                </div>
                {userRole === "admin" && (
                    <button className="btn-primary" style={{ fontSize: 13 }} onClick={() => { setShowAddForm(!showAddForm); setEditingId(null); resetForm(); }}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: 6 }}>
                            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        Add Student
                    </button>
                )}
            </div>

            {/* Success message */}
            {successMsg && (
                <div className="animate-fade-in" style={{ padding: "12px 16px", marginBottom: 16, borderRadius: "var(--radius-sm)", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "var(--success)", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="M5.5 8l2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {successMsg}
                </div>
            )}

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
                {[
                    { label: "Total Students", value: students.length.toString(), color: "var(--accent-primary)" },
                    { label: "Active", value: activeCount.toString(), color: "var(--success)" },
                    { label: "Inactive", value: (students.length - activeCount).toString(), color: "var(--error)" },
                    { label: "Avg. Score", value: `${avgScore}%`, color: "var(--warning)" },
                ].map((s) => (
                    <div key={s.label} className="card" style={{ padding: "16px 20px" }}>
                        <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Add / Edit Form */}
            {(showAddForm || editingId) && (
                <div className="card animate-fade-in" style={{ padding: 24, marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
                        {editingId ? "Edit Student" : "Add New Student"}
                    </h3>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
                        {[
                            { label: "Full Name *", value: formName, setter: setFormName, placeholder: "e.g., John Doe" },
                            { label: "Roll Number *", value: formRoll, setter: setFormRoll, placeholder: "e.g., 2026011" },
                            { label: "Email *", value: formEmail, setter: setFormEmail, placeholder: "e.g., john@school.edu" },
                            { label: "Phone", value: formPhone, setter: setFormPhone, placeholder: "e.g., 9876543220" },
                            ...(editingId ? [
                                { label: "Class *", value: formClass, setter: setFormClass, placeholder: "e.g., 10" },
                                { label: "Section *", value: formSection, setter: setFormSection, placeholder: "e.g., A" },
                            ] : []),
                        ].map((field) => (
                            <div key={field.label}>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>{field.label}</label>
                                <input type="text" placeholder={field.placeholder} value={field.value} onChange={(e) => field.setter(e.target.value)} style={inputStyle} />
                            </div>
                        ))}
                        {editingId && (
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>Avg. Score</label>
                                <input type="number" placeholder="e.g., 85" value={formScore} onChange={(e) => setFormScore(e.target.value)} style={inputStyle} />
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn-primary" style={{ fontSize: 13 }} onClick={editingId ? handleSaveEdit : handleAdd}>
                            {editingId ? "Save Changes" : "Add Student"}
                        </button>
                        <button onClick={() => { setShowAddForm(false); setEditingId(null); resetForm(); }}
                            style={{ padding: "10px 16px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", background: "transparent", color: "var(--text-secondary)", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Search and Filter */}
            <div className="card" style={{ padding: 16, marginBottom: 16, display: "flex", gap: 12, alignItems: "center" }}>
                <input type="text" placeholder="Search by name, roll number, or email..." value={search} onChange={(e) => setSearch(e.target.value)}
                    style={{ flex: 1, ...inputStyle }} />
                <div style={{ display: "flex", gap: 4 }}>
                    {classes.map((cls) => {
                        const isDisabled = userRole === "faculty" && cls !== "All" && !facultyAssignments.some(a => a.class === cls);
                        return (
                            <button key={cls} onClick={() => !isDisabled && setClassFilter(cls)}
                                disabled={isDisabled}
                                style={{
                                    padding: "8px 14px",
                                    borderRadius: 6,
                                    border: "none",
                                    background: classFilter === cls ? "var(--accent-primary)" : "var(--bg-input)",
                                    color: classFilter === cls ? "white" : "var(--text-muted)",
                                    cursor: isDisabled ? "not-allowed" : "pointer",
                                    opacity: isDisabled ? 0.3 : 1,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    fontFamily: "inherit",
                                    transition: "all var(--transition-fast)"
                                }}>
                                {cls === "All" ? "All" : `Class ${cls}`}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Student Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-card-hover)", borderBottom: "1px solid var(--border-subtle)" }}>
                            {["Student", "Roll No", "Class", "Email", "Phone", "Avg Score", "Status", ...(userRole === "admin" ? ["Actions"] : [])].map((h) => (
                                <th key={h} style={{ padding: "12px 14px", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textAlign: "left", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((student, i) => (
                            <tr key={student.id}
                                style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none", transition: "background var(--transition-fast)" }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                <td style={{ padding: "12px 14px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white" }}>
                                            {student.name.split(" ").map((n) => n[0]).join("")}
                                        </div>
                                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{student.name}</span>
                                    </div>
                                </td>
                                <td style={{ padding: "12px 14px", fontSize: 13, color: "var(--text-secondary)", fontFamily: "monospace" }}>{student.rollNo}</td>
                                <td style={{ padding: "12px 14px", fontSize: 13, color: "var(--text-secondary)" }}>{student.class}-{student.section}</td>
                                <td style={{ padding: "12px 14px", fontSize: 12, color: "var(--text-muted)" }}>{student.email}</td>
                                <td style={{ padding: "12px 14px", fontSize: 12, color: "var(--text-muted)" }}>{student.phone}</td>
                                <td style={{ padding: "12px 14px" }}><ScoreBadge score={student.avgScore} /></td>
                                <td style={{ padding: "12px 14px" }}>
                                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, background: student.status === "Active" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: student.status === "Active" ? "var(--success)" : "var(--error)" }}>
                                        {student.status}
                                    </span>
                                </td>
                                {userRole === "admin" && (
                                    <td style={{ padding: "12px 14px" }}>
                                        {confirmDeleteId === student.id ? (
                                            <div style={{ display: "flex", gap: 4 }}>
                                                <button onClick={() => handleRemove(student.id, student.name)}
                                                    style={{ padding: "4px 10px", fontSize: 12, border: "none", borderRadius: 6, background: "var(--error)", color: "white", cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>
                                                    Confirm
                                                </button>
                                                <button onClick={() => setConfirmDeleteId(null)}
                                                    style={{ padding: "4px 10px", fontSize: 12, border: "1px solid var(--border-subtle)", borderRadius: 6, background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontFamily: "inherit" }}>
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ display: "flex", gap: 6 }}>
                                                <button onClick={() => startEdit(student)}
                                                    style={{ padding: "4px 10px", fontSize: 12, border: "1px solid var(--border-subtle)", borderRadius: 6, background: "transparent", color: "var(--accent-primary)", cursor: "pointer", fontFamily: "inherit" }}>
                                                    Edit
                                                </button>
                                                <button onClick={() => setConfirmDeleteId(student.id)}
                                                    style={{ padding: "4px 10px", fontSize: 12, border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, background: "transparent", color: "var(--error)", cursor: "pointer", fontFamily: "inherit" }}>
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr><td colSpan={8} style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>No students found matching your criteria.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
