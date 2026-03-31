"use client";

import { useState, useEffect } from "react";
import { getStudents, updateStudent, removeStudent, StudentRecord, getAcademicYears, getClasses, getSections } from "@/lib/studentStore";
import Link from "next/link";

export default function StudentsPage() {
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [years, setYears] = useState<string[]>([]);
    const [search, setSearch] = useState("");
    const [selectedYear, setSelectedYear] = useState("2024-2025");
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
    const [deletingStudent, setDeletingStudent] = useState<StudentRecord | null>(null);

    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    useEffect(() => {
        const loadInitial = async () => {
            const [studentData, yearData, classData] = await Promise.all([
                getStudents(),
                getAcademicYears(),
                getClasses()
            ]);
            setStudents(studentData);
            setYears(yearData);
            setClasses(classData);
        };
        loadInitial();
    }, []);

    useEffect(() => {
        if (selectedClass) {
            getSections(selectedClass).then(setSections);
        } else {
            setSections([]);
        }
    }, [selectedClass]);

    const isHierarchySelected = selectedYear && selectedClass && selectedSection;

    const filtered = isHierarchySelected ? students.filter((s) => {
        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.rollNo.toLowerCase().includes(search.toLowerCase());
        const matchesYear = s.academicYear === selectedYear;
        const matchesClass = s.class === selectedClass;
        const matchesSection = s.section === selectedSection;
        return matchesSearch && matchesYear && matchesClass && matchesSection;
    }) : [];

    const activeCount = filtered.filter(s => s.status === "Active").length;

    const handleStatusToggle = async (id: string, name: string, currentStatus: string) => {
        const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
        await updateStudent(id, { is_active: newStatus === "Active" });
        setStudents(await getStudents());
        setSuccessMsg(`Student "${name}" ${newStatus === "Active" ? "activated" : "deactivated"}.`);
        setTimeout(() => setSuccessMsg(""), 3000);
    };

    const handleDeleteClick = (s: StudentRecord) => {
        setDeletingStudent(s);
    };

    const confirmDelete = async () => {
        if (deletingStudent) {
            await removeStudent(deletingStudent.id);
            setStudents(await getStudents());
            setSuccessMsg(`Student "${deletingStudent.name}" has been deleted.`);
            setDeletingStudent(null);
            setTimeout(() => setSuccessMsg(""), 3000);
        }
    };

    const handleEditSave = async (updated: Partial<StudentRecord>) => {
        if (editingStudent) {
            // Map keys if necessary, but assuming backend matches
            await updateStudent(editingStudent.id, updated);
            setStudents(await getStudents());
            setEditingStudent(null);
            setSuccessMsg(`Student details updated successfully.`);
            setTimeout(() => setSuccessMsg(""), 3000);
        }
    };

    return (
        <div className="animate-slide-up" style={{ maxWidth: 1200, paddingBottom: 40 }}>
            {/* Header section */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: "2rem", fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
                        Student <span className="gradient-text">Management</span>
                    </h1>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 4 }}>
                        Manage academic hierarchy, student profiles, and enrolment status.
                    </p>
                </div>
                <Link href="/dashboard/students/create" className="btn-premium btn-premium-primary" style={{ textDecoration: "none" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    New Student
                </Link>
            </div>

            {successMsg && (
                <div className="animate-slide-up" style={{ padding: "12px 16px", marginBottom: 24, background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "var(--success)", fontSize: '13px', borderRadius: "var(--radius-sm)", display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    {successMsg}
                </div>
            )}

            {/* Premium Filter Bar */}
            <div className="card-premium" style={{ marginBottom: 24, padding: '20px' }}>
                <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div style={{ flex: 1, minWidth: 240 }}>
                        <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Search Repository</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="Search by name or roll number..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px 10px 36px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }}
                            />
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </div>
                    </div>
                    <div style={{ width: 160 }}>
                        <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Academic Year</label>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none", cursor: 'pointer' }}
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div style={{ width: 160 }}>
                        <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Standard</label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none", cursor: 'pointer' }}
                        >
                            <option value="">Select Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.display_name || c.name}</option>)}
                        </select>
                    </div>
                    <div style={{ width: 140 }}>
                        <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Section</label>
                        <select
                            value={selectedSection}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none", cursor: 'pointer' }}
                            disabled={!selectedClass}
                        >
                            <option value="">Select Section</option>
                            {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Section */}
            {isHierarchySelected ? (
                <div className="card-premium" style={{ padding: 0 }}>
                    <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center", background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ background: 'var(--accent-primary)', width: 8, height: 8, borderRadius: '50%' }}></div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{filtered.length} Students found in {selectedYear} • Class {selectedClass}-{selectedSection}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', fontWeight: 600 }}>{activeCount} Active</span>
                            <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontWeight: 600 }}>{filtered.length - activeCount} Inactive</span>
                        </div>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-subtle)" }}>
                                    {["Roll No", "Student Name", "Guardian", "Contact", "Status", "Actions"].map((h) => (
                                        <th key={h} style={{ padding: "14px 24px", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textAlign: "left", textTransform: "uppercase", letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length > 0 ? filtered.map((s, i) => (
                                    <tr
                                        key={s.id}
                                        className="hover-trigger"
                                        style={{
                                            borderBottom: i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none",
                                            transition: 'background 0.2s ease',
                                        }}
                                    >
                                        <td style={{ padding: "16px 24px", fontSize: '13px', fontWeight: 700, color: 'var(--accent-primary)' }}>{s.rollNo}</td>
                                        <td style={{ padding: "16px 24px" }}>
                                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{s.name}</div>
                                            <div style={{ fontSize: '11px', color: "var(--text-muted)" }}>{s.email}</div>
                                        </td>
                                        <td style={{ padding: "16px 24px", fontSize: '13px', color: 'var(--text-secondary)' }}>{s.parentName}</td>
                                        <td style={{ padding: "16px 24px", fontSize: '13px', color: 'var(--text-secondary)' }}>{s.phone}</td>
                                        <td style={{ padding: "16px 24px" }}>
                                            <button
                                                onClick={() => handleStatusToggle(s.id, s.name, s.status)}
                                                style={{
                                                    cursor: "pointer",
                                                    fontSize: '10px',
                                                    fontWeight: 800,
                                                    padding: "4px 10px",
                                                    borderRadius: '6px',
                                                    border: '1px solid transparent',
                                                    background: s.status === "Active" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                                                    color: s.status === "Active" ? "var(--success)" : "var(--error)",
                                                    transition: 'all 0.2s ease',
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.02em',
                                                    outline: 'none'
                                                }}
                                            >
                                                {s.status}
                                            </button>
                                        </td>
                                        <td style={{ padding: "16px 24px" }}>
                                            <div style={{ display: "flex", gap: 8 }}>
                                                <button
                                                    onClick={() => setEditingStudent(s)}
                                                    className="btn-premium btn-premium-secondary"
                                                    style={{ padding: '4px 10px', fontSize: '11px' }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(s)}
                                                    className="btn-premium btn-premium-secondary"
                                                    style={{ padding: '4px 10px', fontSize: '11px', color: 'var(--error)' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} style={{ padding: 60, textAlign: "center", color: "var(--text-muted)", fontSize: '14px' }}>
                                            <div style={{ opacity: 0.3, marginBottom: 12 }}>📭</div>
                                            No students found matching your criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div
                    className="card-premium animate-pulse"
                    style={{
                        padding: 80,
                        textAlign: "center",
                        background: "rgba(255,255,255,0.01)",
                        borderStyle: "dashed",
                        borderColor: 'rgba(255,255,255,0.1)'
                    }}
                >
                    <div style={{ marginBottom: 20 }}>
                        <div style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            background: 'rgba(99,102,241,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto',
                            border: '1px solid rgba(99,102,241,0.1)'
                        }}>
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                        </div>
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Dynamic Student Roster</h3>
                    <p style={{ fontSize: '0.9rem', color: "var(--text-muted)", maxWidth: 440, margin: "0 auto", lineHeight: 1.6 }}>
                        Select the Academic Year, Standard, and Section to load the corresponding student records and manage profiles.
                    </p>
                </div>
            )}

            {editingStudent && (
                <EditStudentModal
                    student={editingStudent}
                    onClose={() => setEditingStudent(null)}
                    onSave={handleEditSave}
                />
            )}

            {deletingStudent && (
                <ConfirmDeleteModal
                    studentName={deletingStudent.name}
                    onClose={() => setDeletingStudent(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}

function ConfirmDeleteModal({ studentName, onClose, onConfirm }: { studentName: string, onClose: () => void, onConfirm: () => void }) {
    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2, 6, 23, 0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(8px)" }}>
            <div className="card-premium animate-scale-in" style={{ width: "100%", maxWidth: 400, padding: 32, textAlign: "center", border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                <div style={{ width: 56, height: 56, background: "rgba(239,68,68,0.1)", color: "var(--error)", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>Discard Student Record?</h2>
                <p style={{ fontSize: '0.9rem', color: "var(--text-muted)", marginBottom: 28, lineHeight: 1.5 }}>
                    This will permanently remove <strong>{studentName}</strong> from the database. This action is irreversible.
                </p>
                <div style={{ display: "flex", gap: 12 }}>
                    <button onClick={onClose} className="btn-premium btn-premium-secondary" style={{ flex: 1, justifyContent: 'center' }}>Keep Record</button>
                    <button onClick={onConfirm} className="btn-premium" style={{ flex: 1, justifyContent: 'center', background: 'var(--error)', border: 'none', color: 'white' }}>Delete Student</button>
                </div>
            </div>
        </div>
    );
}

function EditStudentModal({ student, onClose, onSave }: { student: StudentRecord, onClose: () => void, onSave: (u: Partial<StudentRecord>) => void }) {
    const [name, setName] = useState(student.name);
    const [rollNo, setRollNo] = useState(student.rollNo);
    const [parentName, setParentName] = useState(student.parentName);
    const [phone, setPhone] = useState(student.phone);
    const [email, setEmail] = useState(student.email);

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2, 6, 23, 0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(8px)" }}>
            <div className="card-premium animate-scale-in" style={{ width: "100%", maxWidth: 540, padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Edit Student Profile</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                </div>

                <div style={{ display: "grid", gap: 20, marginBottom: 32 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 16 }}>
                        <div>
                            <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Full Legal Name</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Roll ID</label>
                            <input type="text" value={rollNo} onChange={e => setRollNo(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: 'none' }} />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Parent / Guardian Name</label>
                        <input type="text" value={parentName} onChange={e => setParentName(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: 'none' }} />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        <div>
                            <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Contact Number</label>
                            <input type="text" value={phone} onChange={e => setPhone(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: '0.7rem', fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, letterSpacing: '0.05em' }}>Email Address</label>
                            <input type="text" value={email} onChange={e => setEmail(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: 'none' }} />
                        </div>
                    </div>
                </div>

                <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                    <button onClick={onClose} className="btn-premium btn-premium-secondary" style={{ padding: '10px 24px' }}>Discard</button>
                    <button onClick={() => onSave({ name, rollNo, parentName, phone, email })} className="btn-premium btn-premium-primary" style={{ padding: '10px 24px' }}>Update Profile</button>
                </div>
            </div>
        </div>
    );
}
