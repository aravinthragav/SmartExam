"use client";

import { useState, useEffect, useCallback } from "react";

interface FacultyAssignment {
    class: string;
    section: string;
}

interface FacultyAccount {
    id: string;
    name: string;
    email: string;
    password?: string;
    department: string;
    assignments: FacultyAssignment[];
    status: "Active" | "Inactive";
}

export default function UserAccessPage() {
    const [users, setUsers] = useState<FacultyAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showInvite, setShowInvite] = useState(false);
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [formName, setFormName] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formPassword, setFormPassword] = useState("");
    const [formDept, setFormDept] = useState("");
    const [formAssignments, setFormAssignments] = useState<FacultyAssignment[]>([{ class: "10", section: "A" }]);
    const [successMsg, setSuccessMsg] = useState("");
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8000/api/v1/faculty", {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (!res.ok) throw new Error("Failed to fetch faculty accounts");
            const data = await res.json();
            
            // Map backend models to frontend schema
            const mapped: FacultyAccount[] = data.map((u: any) => ({
                id: u.id,
                name: u.full_name,
                email: u.email,
                department: u.department || "General",
                status: u.is_active ? "Active" : "Inactive",
                assignments: u.assigned_sections?.map((s: any) => ({
                    class: s.name.split("-")[0] || "10", // Fallback parsing
                    section: s.name.split("-")[1] || "A"
                })) || []
            }));
            setUsers(mapped);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const activeCount = users.filter((u) => u.status === "Active").length;

    const filtered = users.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()) ||
            u.department.toLowerCase().includes(search.toLowerCase())
    );

    const handleConfirm = async () => {
        if (!formName || !formEmail || (!editingUserId && !formPassword)) return;
        setError("");
        setLoading(true);

        try {
            const url = editingUserId 
                ? `http://localhost:8000/api/v1/faculty/${editingUserId}`
                : "http://localhost:8000/api/v1/faculty";
            
            const method = editingUserId ? "PUT" : "POST";
            
            const body: any = {
                full_name: formName,
                email: formEmail,
                department: formDept,
                is_active: true,
                section_ids: [] // Future: map class/section to actual IDs
            };
            if (formPassword) body.password = formPassword;

            const res = await fetch(url, {
                method,
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.detail || "Operation failed");
            }

            setSuccessMsg(editingUserId ? `Faculty "${formName}" updated.` : `Faculty account created for ${formEmail}.`);
            resetForm();
            fetchUsers();
            setTimeout(() => setSuccessMsg(""), 5000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormName("");
        setFormEmail("");
        setFormPassword("");
        setFormDept("");
        setFormAssignments([{ class: "10", section: "A" }]);
        setEditingUserId(null);
        setShowInvite(false);
    };

    const handleEdit = (user: FacultyAccount) => {
        setEditingUserId(user.id);
        setFormName(user.name);
        setFormEmail(user.email);
        setFormPassword(""); // Don't show hashed password
        setFormDept(user.department);
        setFormAssignments(user.assignments && user.assignments.length > 0 ? user.assignments : [{ class: "10", section: "A" }]);
        setShowInvite(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleRemove = async (id: string, name: string) => {
        setError("");
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:8000/api/v1/faculty/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (!res.ok) throw new Error("Failed to remove faculty");
            
            setConfirmDeleteId(null);
            setSuccessMsg(`"${name}" has been removed.`);
            fetchUsers();
            setTimeout(() => setSuccessMsg(""), 5000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addAssignmentRow = () => {
        setFormAssignments([...formAssignments, { class: "10", section: "A" }]);
    };

    const removeAssignmentRow = (index: number) => {
        if (formAssignments.length <= 1) return;
        setFormAssignments(formAssignments.filter((_, i) => i !== index));
    };

    const updateAssignment = (index: number, field: keyof FacultyAssignment, value: string) => {
        const updated = [...formAssignments];
        updated[index] = { ...updated[index], [field]: value };
        setFormAssignments(updated);
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>User Access</h1>
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                        Manage faculty accounts and class assignments
                    </p>
                </div>
                <button
                    className="btn-primary"
                    style={{ fontSize: 13 }}
                    onClick={() => {
                        if (editingUserId) {
                            resetForm();
                        } else {
                            setShowInvite(!showInvite);
                        }
                    }}
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: 6 }}>
                        <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {showInvite && !editingUserId ? "Close Form" : "Add Faculty"}
                </button>
            </div>

            {/* Success Message */}
            {successMsg && (
                <div className="animate-fade-in" style={{ padding: "12px 16px", marginBottom: 16, borderRadius: "var(--radius-sm)", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.3)", color: "var(--success)", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="M5.5 8l2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {successMsg}
                </div>
            )}

            {/* Form */}
            {showInvite && (
                <div className="card animate-fade-in" style={{ padding: 24, marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
                        {editingUserId ? `Edit Faculty: ${formName}` : "Create New Faculty Account"}
                    </h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                        <div>
                            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Full Name *</label>
                            <input type="text" placeholder="Dr. Sarah Connor" value={formName} onChange={(e) => setFormName(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Email Address *</label>
                            <input type="email" placeholder="sarah@school.edu" value={formEmail} onChange={(e) => setFormEmail(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Password *</label>
                            <input type="text" placeholder="faculty@123" value={formPassword} onChange={(e) => setFormPassword(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Department *</label>
                            <input type="text" placeholder="Science" value={formDept} onChange={(e) => setFormDept(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
                        </div>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>Assigned Classes *</label>
                            <button onClick={addAssignmentRow} style={{ fontSize: 11, background: "rgba(99,102,241,0.1)", color: "var(--accent-primary)", border: "none", padding: "4px 10px", borderRadius: 4, cursor: "pointer", fontWeight: 600 }}>
                                + Add Class
                            </button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {formAssignments.map((as, idx) => (
                                <div key={idx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    <select value={as.class} onChange={(e) => updateAssignment(idx, "class", e.target.value)}
                                        style={{ flex: 1, padding: "8px 12px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }}>
                                        {["7", "8", "9", "10", "11", "12"].map(c => <option key={c} value={c}>Class {c}</option>)}
                                    </select>
                                    <select value={as.section} onChange={(e) => updateAssignment(idx, "section", e.target.value)}
                                        style={{ flex: 1, padding: "8px 12px", background: "var(--bg-input)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: 13, outline: "none" }}>
                                        {["A", "B", "C", "D"].map(s => <option key={s} value={s}>Section {s}</option>)}
                                    </select>
                                    <button onClick={() => removeAssignmentRow(idx)} disabled={formAssignments.length <= 1} style={{ padding: "8px", color: "var(--error)", opacity: formAssignments.length <= 1 ? 0.3 : 1, background: "transparent", border: "none", cursor: "pointer" }}>
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, paddingTop: 12, borderTop: "1px solid var(--border-subtle)" }}>
                        <button className="btn-primary" style={{ padding: "10px 24px" }} onClick={handleConfirm}>
                            Confirm
                        </button>
                        <button onClick={resetForm} style={{ padding: "10px 24px", background: "transparent", border: "1px solid var(--border-subtle)", color: "var(--text-secondary)", borderRadius: "var(--radius-sm)", cursor: "pointer" }}>
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
                {[
                    { label: "Total Faculty", value: users.length.toString(), color: "var(--accent-primary)" },
                    { label: "Active", value: activeCount.toString(), color: "var(--success)" },
                    { label: "Inactive", value: (users.length - activeCount).toString(), color: "var(--warning)" },
                ].map((s) => (
                    <div key={s.label} className="card" style={{ padding: "16px 20px" }}>
                        <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Search */}
            <div className="card" style={{ padding: 12, marginBottom: 16 }}>
                <input type="text" placeholder="Search faculty..." value={search} onChange={(e) => setSearch(e.target.value)}
                    style={{ width: "100%", padding: "10px 14px", background: "var(--bg-input)", border: "none", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
            </div>

            {/* User Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-card-hover)", borderBottom: "1px solid var(--border-subtle)" }}>
                            {["Faculty", "Department", "Assignments", "Status", "Actions"].map((h) => (
                                <th key={h} style={{ padding: "12px 16px", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textAlign: "left", textTransform: "uppercase" }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((user, i) => (
                            <tr key={user.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
                                <td style={{ padding: "14px 16px" }}>
                                    <div style={{ fontWeight: 600, fontSize: 13 }}>{user.name}</div>
                                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{user.email}</div>
                                </td>
                                <td style={{ padding: "14px 16px", fontSize: 12 }}>{user.department}</td>
                                <td style={{ padding: "14px 16px" }}>
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                                        {user.assignments?.map((as, idx) => (
                                            <span key={idx} style={{ fontSize: 10, fontWeight: 700, background: "rgba(99,102,241,0.1)", color: "var(--accent-primary)", padding: "2px 6px", borderRadius: 4 }}>
                                                {as.class}-{as.section}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td style={{ padding: "14px 16px" }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: user.status === "Active" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: user.status === "Active" ? "var(--success)" : "var(--error)" }}>
                                        {user.status}
                                    </span>
                                </td>
                                <td style={{ padding: "14px 16px" }}>
                                    <div style={{ display: "flex", gap: 8 }}>
                                        <button onClick={() => handleEdit(user)} style={{ border: "none", background: "none", color: "var(--accent-primary)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Edit</button>
                                        <button onClick={() => handleRemove(user.id, user.name)} style={{ border: "none", background: "none", color: "var(--error)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Remove</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
