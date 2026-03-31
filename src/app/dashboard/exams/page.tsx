"use client";

import { useState } from "react";

/* ── Types ── */
type ExamStep = "class" | "section" | "subject" | "exams";

interface ExamItem {
    id: string;
    name: string;
    totalMarks: number;
    duration: string;
    date: string;
    status: "draft" | "active" | "completed" | "archived";
    studentsEvaluated: number;
    totalStudents: number;
    avgScore: number | null;
}

/* ── Data ── */
const classes = ["6", "7", "8", "9", "10", "11", "12"];

const sectionsByClass: Record<string, string[]> = {
    "6": ["A", "B"], "7": ["A", "B", "C"], "8": ["A", "B"],
    "9": ["A", "B", "C"], "10": ["A", "B", "C", "D"],
    "11": ["A", "B"], "12": ["A", "B", "C"],
};

const subjectsByClass: Record<string, { name: string; code: string }[]> = {
    "6": [{ name: "Mathematics", code: "MAT" }, { name: "Science", code: "SCI" }, { name: "English", code: "ENG" }],
    "7": [{ name: "Mathematics", code: "MAT" }, { name: "Science", code: "SCI" }, { name: "English", code: "ENG" }],
    "8": [{ name: "Mathematics", code: "MAT" }, { name: "Science", code: "SCI" }, { name: "Social Science", code: "SSC" }],
    "9": [{ name: "Mathematics", code: "MAT" }, { name: "Science", code: "SCI" }, { name: "Social Science", code: "SSC" }, { name: "English", code: "ENG" }],
    "10": [{ name: "Physics", code: "PHY" }, { name: "Chemistry", code: "CHE" }, { name: "Mathematics", code: "MAT" }, { name: "Biology", code: "BIO" }, { name: "English", code: "ENG" }],
    "11": [{ name: "Physics", code: "PHY" }, { name: "Chemistry", code: "CHE" }, { name: "Mathematics", code: "MAT" }, { name: "Computer Science", code: "CS" }],
    "12": [{ name: "Physics", code: "PHY" }, { name: "Chemistry", code: "CHE" }, { name: "Mathematics", code: "MAT" }, { name: "Computer Science", code: "CS" }],
};

const sampleExams: Record<string, ExamItem[]> = {
    "10_A_PHY": [
        { id: "E1", name: "Physics Midterm 2025", totalMarks: 80, duration: "3 hours", date: "2025-02-28", status: "completed", studentsEvaluated: 30, totalStudents: 32, avgScore: 64.2 },
        { id: "E2", name: "Physics Unit Test 3", totalMarks: 25, duration: "45 min", date: "2025-01-15", status: "completed", studentsEvaluated: 32, totalStudents: 32, avgScore: 18.5 },
        { id: "E3", name: "Physics Final Exam 2025", totalMarks: 100, duration: "3 hours", date: "2025-03-20", status: "draft", studentsEvaluated: 0, totalStudents: 32, avgScore: null },
    ],
    "10_A_CHE": [
        { id: "E4", name: "Chemistry Midterm 2025", totalMarks: 80, duration: "3 hours", date: "2025-02-27", status: "active", studentsEvaluated: 15, totalStudents: 32, avgScore: null },
    ],
    "10_A_MAT": [
        { id: "E5", name: "Mathematics Midterm 2025", totalMarks: 80, duration: "3 hours", date: "2025-02-26", status: "completed", studentsEvaluated: 32, totalStudents: 32, avgScore: 58.7 },
        { id: "E6", name: "Mathematics Unit Test 4", totalMarks: 25, duration: "45 min", date: "2025-03-10", status: "draft", studentsEvaluated: 0, totalStudents: 32, avgScore: null },
    ],
};

const statusConfig: Record<string, { bg: string; color: string; label: string }> = {
    draft: { bg: "rgba(156,163,175,0.1)", color: "#9ca3af", label: "Draft" },
    active: { bg: "rgba(99,102,241,0.1)", color: "#6366f1", label: "Active" },
    completed: { bg: "rgba(34,197,94,0.1)", color: "#22c55e", label: "Completed" },
    archived: { bg: "rgba(107,114,128,0.1)", color: "#6b7280", label: "Archived" },
};

const stepConfig: { key: ExamStep; label: string; number: number }[] = [
    { key: "class", label: "Select Class", number: 1 },
    { key: "section", label: "Select Section", number: 2 },
    { key: "subject", label: "Select Subject", number: 3 },
    { key: "exams", label: "Exams", number: 4 },
];

/* ── Component ── */
export default function ExamManagementPage() {
    const [step, setStep] = useState<ExamStep>("class");
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");
    const [showModal, setShowModal] = useState(false);

    const currentIdx = stepConfig.findIndex((s) => s.key === step);
    const exams = sampleExams[`${selectedClass}_${selectedSection}_${selectedSubject}`] || [];
    const subjectName = subjectsByClass[selectedClass]?.find(s => s.code === selectedSubject)?.name || "";

    const goBack = () => {
        if (step === "section") { setStep("class"); setSelectedSection(""); }
        else if (step === "subject") { setStep("section"); setSelectedSubject(""); }
        else if (step === "exams") { setStep("subject"); }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Exam Management</h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Create and manage exams by class, section, and subject</p>
            </div>

            {/* Stepper */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: 28, gap: 0 }}>
                {stepConfig.map((s, i) => {
                    const isActive = s.key === step;
                    const isCompleted = i < currentIdx;
                    const isFuture = i > currentIdx;
                    return (
                        <div key={s.key} style={{ display: "flex", alignItems: "center", flex: i < stepConfig.length - 1 ? 1 : undefined }}>
                            <div onClick={() => { if (isCompleted) setStep(s.key); }}
                                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: isCompleted ? "pointer" : "default", minWidth: 90 }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 14, fontWeight: 700,
                                    background: isActive ? "var(--accent-gradient)" : isCompleted ? "var(--success)" : "var(--bg-input)",
                                    color: isActive || isCompleted ? "white" : "var(--text-muted)",
                                    border: isActive ? "2px solid var(--accent-primary)" : "2px solid transparent",
                                    boxShadow: isActive ? "var(--shadow-glow)" : "none",
                                }}>
                                    {isCompleted ? "✓" : s.number}
                                </div>
                                <span style={{
                                    fontSize: 11, fontWeight: isActive ? 600 : 400, whiteSpace: "nowrap",
                                    color: isActive ? "var(--text-primary)" : isFuture ? "var(--text-muted)" : "var(--text-secondary)"
                                }}>
                                    {s.label}
                                </span>
                            </div>
                            {i < stepConfig.length - 1 && (
                                <div style={{
                                    flex: 1, height: 2, marginBottom: 22, marginLeft: 4, marginRight: 4,
                                    background: isCompleted ? "var(--success)" : "var(--bg-input)"
                                }} />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Breadcrumb */}
            {step !== "class" && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, fontSize: 13, color: "var(--text-muted)" }}>
                    <span style={{ cursor: "pointer", color: "var(--accent-primary)" }} onClick={() => { setStep("class"); setSelectedClass(""); setSelectedSection(""); setSelectedSubject(""); }}>All Classes</span>
                    {selectedClass && (
                        <><span>/</span><span style={{ cursor: step !== "section" ? "pointer" : "default", color: step !== "section" ? "var(--accent-primary)" : "var(--text-muted)" }}
                            onClick={() => { if (step !== "section") { setStep("section"); setSelectedSection(""); setSelectedSubject(""); } }}>Class {selectedClass}</span></>
                    )}
                    {selectedSection && (
                        <><span>/</span><span style={{ cursor: step === "exams" ? "pointer" : "default", color: step === "exams" ? "var(--accent-primary)" : "var(--text-muted)" }}
                            onClick={() => { if (step === "exams") { setStep("subject"); setSelectedSubject(""); } }}>Section {selectedSection}</span></>
                    )}
                    {selectedSubject && step === "exams" && (
                        <><span>/</span><span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{subjectName}</span></>
                    )}
                </div>
            )}

            {/* STEP 1: CLASS */}
            {step === "class" && (
                <div className="card animate-fade-in" style={{ padding: 28 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Select Class</h2>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Choose the class to manage exams</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                        {classes.map((cls) => (
                            <button key={cls} onClick={() => { setSelectedClass(cls); setStep("section"); }}
                                style={{ padding: "24px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", cursor: "pointer", fontSize: 24, fontWeight: 700, fontFamily: "inherit", textAlign: "center", transition: "all var(--transition-fast)" }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                            >
                                {cls}<div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 6 }}>Class</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 2: SECTION */}
            {step === "section" && (
                <div className="card animate-fade-in" style={{ padding: 28 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Select Section</h2>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Class {selectedClass} — Choose the section</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                        {(sectionsByClass[selectedClass] || ["A"]).map((sec) => (
                            <button key={sec} onClick={() => { setSelectedSection(sec); setStep("subject"); }}
                                style={{ padding: "24px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", cursor: "pointer", fontSize: 26, fontWeight: 700, fontFamily: "inherit", textAlign: "center", transition: "all var(--transition-fast)" }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                            >
                                {sec}<div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 6 }}>Section</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 3: SUBJECT */}
            {step === "subject" && (
                <div className="card animate-fade-in" style={{ padding: 28 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Select Subject</h2>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Class {selectedClass}{selectedSection} — Choose the subject</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
                        {(subjectsByClass[selectedClass] || []).map((subj) => (
                            <button key={subj.code} onClick={() => { setSelectedSubject(subj.code); setStep("exams"); }}
                                style={{ padding: "20px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "all var(--transition-fast)" }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                            >
                                <div style={{ fontSize: 16, fontWeight: 600 }}>{subj.name}</div>
                                <div style={{ fontSize: 12, color: "var(--accent-primary)", marginTop: 4 }}>{subj.code}</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 4: EXAMS */}
            {step === "exams" && (
                <div className="animate-fade-in">
                    <div className="card" style={{ padding: 20, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>
                                {subjectName} Exams — Class {selectedClass}{selectedSection}
                            </h3>
                            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{exams.length} exam{exams.length !== 1 ? "s" : ""}</p>
                        </div>
                        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Create New Exam</button>
                    </div>

                    {exams.length === 0 ? (
                        <div className="card" style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>
                            <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
                            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>No exams yet</div>
                            <div style={{ fontSize: 13 }}>Create your first exam for Class {selectedClass}{selectedSection} — {subjectName}</div>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {exams.map((exam) => {
                                const sc = statusConfig[exam.status];
                                const progress = exam.totalStudents > 0 ? (exam.studentsEvaluated / exam.totalStudents) * 100 : 0;
                                return (
                                    <div key={exam.id} className="card" style={{ padding: "20px 24px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                                            <div>
                                                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>{exam.name}</div>
                                                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                                    {exam.totalMarks} marks • {exam.duration} • {exam.date}
                                                </div>
                                            </div>
                                            <span style={{ padding: "4px 12px", borderRadius: 20, background: sc.bg, color: sc.color, fontSize: 11, fontWeight: 600 }}>
                                                ● {sc.label}
                                            </span>
                                        </div>
                                        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11, color: "var(--text-muted)" }}>
                                                    <span>Evaluated: {exam.studentsEvaluated}/{exam.totalStudents}</span>
                                                    <span>{Math.round(progress)}%</span>
                                                </div>
                                                <div style={{ height: 4, background: "var(--bg-input)", borderRadius: 99, overflow: "hidden" }}>
                                                    <div style={{ width: `${progress}%`, height: "100%", borderRadius: 99, background: "var(--accent-primary)", transition: "width 0.6s" }} />
                                                </div>
                                            </div>
                                            {exam.avgScore !== null && (
                                                <div style={{ textAlign: "center", padding: "6px 16px", background: "var(--bg-input)", borderRadius: 8 }}>
                                                    <div style={{ fontSize: 16, fontWeight: 700, color: exam.avgScore >= exam.totalMarks * 0.6 ? "#22c55e" : "#f59e0b" }}>
                                                        {exam.avgScore}
                                                    </div>
                                                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Avg Score</div>
                                                </div>
                                            )}
                                            <div style={{ display: "flex", gap: 6 }}>
                                                <button className="btn-secondary" style={{ padding: "6px 12px", fontSize: 12 }}>View</button>
                                                {exam.status === "draft" && <button className="btn-primary" style={{ padding: "6px 12px", fontSize: 12 }}>Activate</button>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Create Exam Modal */}
                    {showModal && (
                        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}
                            onClick={() => setShowModal(false)}>
                            <div className="card" style={{ padding: 28, width: 480, maxWidth: "90%" }} onClick={(e) => e.stopPropagation()}>
                                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Create New Exam</h3>
                                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                                    <div>
                                        <label style={{ fontSize: 12, fontWeight: 500, display: "block", marginBottom: 4, color: "var(--text-muted)" }}>Exam Name</label>
                                        <input type="text" placeholder={`${subjectName} Final Exam 2025`} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, fontFamily: "inherit" }} />
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                        <div>
                                            <label style={{ fontSize: 12, fontWeight: 500, display: "block", marginBottom: 4, color: "var(--text-muted)" }}>Total Marks</label>
                                            <input type="number" placeholder="80" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, fontFamily: "inherit" }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: 12, fontWeight: 500, display: "block", marginBottom: 4, color: "var(--text-muted)" }}>Duration</label>
                                            <input type="text" placeholder="3 hours" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, fontFamily: "inherit" }} />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: 12, fontWeight: 500, display: "block", marginBottom: 4, color: "var(--text-muted)" }}>Exam Date</label>
                                        <input type="date" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-subtle)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, fontFamily: "inherit" }} />
                                    </div>
                                    <div style={{ fontSize: 12, color: "var(--text-muted)", padding: "8px 12px", background: "var(--bg-input)", borderRadius: 8 }}>
                                        📌 Class {selectedClass}{selectedSection} • {subjectName}
                                    </div>
                                </div>
                                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                                    <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button className="btn-primary" onClick={() => setShowModal(false)}>Create Exam</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {step !== "class" && (
                <div style={{ marginTop: 20 }}><button className="btn-secondary" onClick={goBack}>← Back</button></div>
            )}
        </div>
    );
}
