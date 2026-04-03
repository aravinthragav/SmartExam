"use client";

import { useState, useEffect, useMemo } from "react";
import { getStudents, StudentRecord } from "@/lib/studentStore";
import { api } from "@/lib/api";

/* ── Types ── */
type EvalStep = "class" | "section" | "students" | "report";

interface TopicPerformance {
    topic: string;
    chapter: string;
    score: number;
    maxScore: number;
    status: "strong" | "average" | "weak";
}

interface StudentResult {
    id: string;
    name: string;
    rollNo: string;
    class: string;
    section: string;
    examName: string;
    subject: string;
    totalScore: number;
    maxScore: number;
    percentage: number;
    grade: string;
    rank: number;
    aiConfidence: number;
    evaluatedAt: string;
    overallVerdict: "excellent" | "good" | "needs_improvement" | "at_risk";
    strengths: string[];
    weakAreas: string[];
    recommendations: string[];
    topicBreakdown: TopicPerformance[];
    examHistory: { exam: string; score: number; maxScore: number; date: string }[];
}

/* ── Helper to merge static list with backend analytics ── */
const enhanceWithAnalytics = (student: StudentRecord, analyticsList: any[]): StudentResult => {
    // Find all evaluations for this student
    const studentEvals = analyticsList.filter(a => a.roll_number === student.rollNo);
    
    let totalScore = 0;
    let maxScoreAggregate = 0;
    let weakAreas: string[] = [];
    let examHistory: any[] = [];
    
    studentEvals.forEach(ev => {
        totalScore += ev.score || 0;
        maxScoreAggregate += ev.max_score || 0;
        if (ev.areas_to_improve && Array.isArray(ev.areas_to_improve)) {
            weakAreas = [...weakAreas, ...ev.areas_to_improve];
        }
        examHistory.push({
            exam: ev.exam_name,
            score: ev.score,
            maxScore: ev.max_score,
            date: ev.date
        });
    });
    
    // Deduplicate weak areas
    weakAreas = Array.from(new Set(weakAreas));
    
    // Fallbacks if no data
    if (maxScoreAggregate === 0) maxScoreAggregate = 100;
    
    const percentage = Math.round((totalScore / maxScoreAggregate) * 100);
    const isHigh = percentage >= 60;
    
    const verdict: "excellent" | "good" | "needs_improvement" | "at_risk" =
        percentage >= 75 ? "excellent" : percentage >= 50 ? "good" : percentage > 35 ? "needs_improvement" : "at_risk";
        
    return {
        id: student.id, name: student.name, rollNo: student.rollNo,
        class: student.class, section: student.section,
        examName: "Aggregated Average", subject: "Overall", 
        totalScore: totalScore, maxScore: maxScoreAggregate,
        percentage: percentage,
        grade: percentage >= 75 ? "A" : percentage >= 50 ? "B" : percentage > 35 ? "C" : "D",
        rank: isHigh ? 1 : Math.floor(Math.random() * 20) + 10, 
        aiConfidence: 0.92, evaluatedAt: new Date().toISOString().split('T')[0],
        overallVerdict: verdict,
        strengths: isHigh
            ? ["Consistent conceptual tracking", "Good baseline understanding"]
            : ["Attempts questions well"],
        weakAreas: weakAreas.length > 0 ? weakAreas : (isHigh ? [] : ["General subject comprehension"]),
        recommendations: isHigh ? ["Encourage advanced problem solving"] : ["Schedule targeted intervention", "Review missed AI identified concepts"],
        topicBreakdown: [], // Removed hardcoded physics metrics to keep it general
        examHistory: examHistory,
    };
};

/* ── Verdict Config ── */
const verdictConfig = {
    excellent: { color: "#22c55e", bg: "rgba(34,197,94,0.1)", label: "Excellent", icon: "🌟" },
    good: { color: "#6366f1", bg: "rgba(99,102,241,0.1)", label: "Good", icon: "👍" },
    needs_improvement: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)", label: "Needs Improvement", icon: "⚠️" },
    at_risk: { color: "#ef4444", bg: "rgba(239,68,68,0.1)", label: "At Risk", icon: "🚨" },
};

const topicStatusColor = { strong: "#22c55e", average: "#f59e0b", weak: "#ef4444" };

/* ── Step Config ── */
const evalSteps: { key: EvalStep; label: string; number: number }[] = [
    { key: "class", label: "Select Class", number: 1 },
    { key: "section", label: "Select Section", number: 2 },
    { key: "students", label: "Select Student", number: 3 },
    { key: "report", label: "Review Report", number: 4 },
];

/* ── Page Component ── */
export default function StudentEvaluationPage() {
    const [step, setStep] = useState<EvalStep>("class");
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedStudent, setSelectedStudent] = useState<StudentResult | null>(null);
    const [allStudents, setAllStudents] = useState<StudentRecord[]>([]);
    const [analyticsData, setAnalyticsData] = useState<any[]>([]);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [facultyAssignments, setFacultyAssignments] = useState<{ class: string, section: string }[]>([]);

    useEffect(() => {
        const load = async () => {
            const studs = await getStudents();
            setAllStudents(studs.filter((s) => s.status === "Active"));
            
            try {
                const results = await api.get<any[]>('/analytics/evaluations');
                setAnalyticsData(results);
            } catch (err) {
                console.error("Failed to fetch analytics");
            }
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
                    if (assignments.length === 1) {
                        setSelectedClass(assignments[0].class);
                        setSelectedSection(assignments[0].section);
                        setStep("students");
                    }
                } catch (e) {
                    console.error("Failed to parse faculty assignments", e);
                }
            }
        }
    }, []);

    const classes = useMemo(() => Array.from(new Set(allStudents.map((s) => s.class))).sort(), [allStudents]);
    const sectionsByClass = useMemo(() => {
        const map: Record<string, string[]> = {};
        allStudents.forEach((s) => {
            if (!map[s.class]) map[s.class] = [];
            if (!map[s.class].includes(s.section)) map[s.class].push(s.section);
        });
        Object.values(map).forEach((arr) => arr.sort());
        return map;
    }, [allStudents]);

    const currentIdx = evalSteps.findIndex((s) => s.key === step);

    const goBack = () => {
        if (userRole === "faculty") {
            if (step === "report") { setStep("students"); setSelectedStudent(null); }
            return;
        }
        if (step === "section") { setStep("class"); setSelectedSection(""); }
        else if (step === "students") { setStep("section"); setSelectedStudent(null); }
        else if (step === "report") { setStep("students"); setSelectedStudent(null); }
    };

    const students = allStudents
        .filter((s) => s.class === selectedClass && s.section === selectedSection)
        .map(s => enhanceWithAnalytics(s, analyticsData))
        .filter(s => s.examHistory.length > 0); // Only show students with actual evaluations

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    Student Evaluation & Review
                </h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Select class, section, and student to view AI-powered performance analysis
                </p>
            </div>

            {/* Stepper */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: 28, gap: 0 }}>
                {evalSteps.map((s, i) => {
                    const isActive = s.key === step;
                    const isCompleted = i < currentIdx;
                    const isFuture = i > currentIdx;
                    return (
                        <div key={s.key} style={{ display: "flex", alignItems: "center", flex: i < evalSteps.length - 1 ? 1 : undefined }}>
                            <div
                                onClick={() => { if (isCompleted) setStep(s.key); }}
                                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: isCompleted ? "pointer" : "default", minWidth: 90 }}
                            >
                                <div style={{
                                    width: 36, height: 36, borderRadius: "50%",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 14, fontWeight: 700,
                                    background: isActive ? "var(--accent-gradient)" : isCompleted ? "var(--success)" : "var(--bg-input)",
                                    color: isActive || isCompleted ? "white" : "var(--text-muted)",
                                    border: isActive ? "2px solid var(--accent-primary)" : "2px solid transparent",
                                    boxShadow: isActive ? "var(--shadow-glow)" : "none",
                                    transition: "all var(--transition-base)",
                                }}>
                                    {isCompleted ? "✓" : s.number}
                                </div>
                                <span style={{
                                    fontSize: 11, fontWeight: isActive ? 600 : 400, whiteSpace: "nowrap",
                                    color: isActive ? "var(--text-primary)" : isFuture ? "var(--text-muted)" : "var(--text-secondary)",
                                }}>
                                    {s.label}
                                </span>
                            </div>
                            {i < evalSteps.length - 1 && (
                                <div style={{
                                    flex: 1, height: 2, marginBottom: 22, marginLeft: 4, marginRight: 4,
                                    background: isCompleted ? "var(--success)" : "var(--bg-input)",
                                    transition: "background var(--transition-base)",
                                }} />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Breadcrumb */}
            {step !== "class" && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, color: "var(--text-muted)" }}>
                    <span style={{ cursor: (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1)) ? "pointer" : "default", color: (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1)) ? "var(--accent-primary)" : "var(--text-muted)" }}
                        onClick={() => { if (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1)) { setStep("class"); setSelectedClass(""); setSelectedSection(""); setSelectedStudent(null); } }}>
                        All Classes
                    </span>
                    {selectedClass && (
                        <>
                            <span>/</span>
                            <span style={{ cursor: (step !== "section" && (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1))) ? "pointer" : "default", color: (step !== "section" && (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1))) ? "var(--accent-primary)" : "var(--text-muted)" }}
                                onClick={() => { if (step !== "section" && (userRole === "admin" || (userRole === "faculty" && facultyAssignments.length > 1))) { setStep("section"); setSelectedSection(""); setSelectedStudent(null); } }}
                            >
                                Class {selectedClass}
                            </span>
                        </>
                    )}
                    {selectedSection && (
                        <>
                            <span>/</span>
                            <span style={{ cursor: step === "report" ? "pointer" : "default", color: step === "report" ? "var(--accent-primary)" : "var(--text-muted)" }}
                                onClick={() => { if (step === "report") { setStep("students"); setSelectedStudent(null); } }}
                            >
                                Section {selectedSection}
                            </span>
                        </>
                    )}
                    {selectedStudent && (
                        <>
                            <span>/</span>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{selectedStudent.name}</span>
                        </>
                    )}
                </div>
            )}

            {/* ═══ STEP 1: CLASS ═══ */}
            {step === "class" && (
                <div className="card animate-fade-in" style={{ padding: 28 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Select Class</h2>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Choose the class to view student evaluations</p>
                    {classes.filter(c => userRole !== "faculty" || facultyAssignments.some(a => a.class === c)).length === 0 ? (
                        <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)", background: "var(--bg-input)", borderRadius: "var(--radius-md)", border: "1px dashed var(--border-subtle)" }}>
                            <div style={{ fontSize: 40, marginBottom: 12 }}>🏫</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>No Students Or Evaluations Found</h3>
                            <p style={{ fontSize: 13 }}>There are no enrolled students yet.</p>
                            <a href="/dashboard/students" className="btn-premium btn-premium-secondary" style={{ display: "inline-block", marginTop: 16, textDecoration: "none" }}>Go to Student Management</a>
                        </div>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                            {classes.filter(c => userRole !== "faculty" || facultyAssignments.some(a => a.class === c)).map((cls) => (
                                <button key={cls} onClick={() => { setSelectedClass(cls); setStep("section"); }}
                                    style={{
                                        padding: "24px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--border-subtle)",
                                        background: "var(--bg-input)", color: "var(--text-primary)", cursor: "pointer",
                                        fontSize: 24, fontWeight: 700, fontFamily: "inherit", textAlign: "center",
                                        transition: "all var(--transition-fast)",
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                                >
                                    {cls}
                                    <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 6 }}>
                                        Class
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ═══ STEP 2: SECTION ═══ */}
            {step === "section" && (
                <div className="card animate-fade-in" style={{ padding: 28 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Select Section</h2>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Class {selectedClass} — Choose the section</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                        {(sectionsByClass[selectedClass] || ["A"]).filter(s => userRole !== "faculty" || facultyAssignments.some(a => a.class === selectedClass && a.section === s)).map((sec) => (
                            <button key={sec} onClick={() => { setSelectedSection(sec); setStep("students"); }}
                                style={{
                                    padding: "24px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--border-subtle)",
                                    background: "var(--bg-input)", color: "var(--text-primary)", cursor: "pointer",
                                    fontSize: 26, fontWeight: 700, fontFamily: "inherit", textAlign: "center",
                                    transition: "all var(--transition-fast)",
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                            >
                                {sec}
                                <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 6 }}>Section</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* ═══ STEP 3: STUDENT LIST ═══ */}
            {step === "students" && (
                <div className="animate-fade-in">
                    <div className="card" style={{ padding: 24, marginBottom: 16 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Class {selectedClass}{selectedSection} — Students
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                            {students.length} student{students.length !== 1 ? "s" : ""} evaluated — click a student to view their detailed review report
                        </p>
                    </div>

                    {students.length === 0 ? (
                        <div className="card" style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>
                            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>No evaluations found</div>
                            <div style={{ fontSize: 13 }}>No students have been evaluated for Class {selectedClass}{selectedSection} yet</div>
                        </div>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
                            {students.map((student) => {
                                const sv = verdictConfig[student.overallVerdict];
                                return (
                                    <div key={student.id} className="card" onClick={() => { setSelectedStudent(student); setStep("report"); }}
                                        style={{ padding: "20px", cursor: "pointer", transition: "all var(--transition-fast)", borderLeft: `4px solid ${sv.color}` }}
                                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = sv.color; e.currentTarget.style.boxShadow = `0 0 20px ${sv.color}20`; e.currentTarget.style.transform = "translateY(-2px)"; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; e.currentTarget.style.borderLeftColor = sv.color; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                                            <div>
                                                <div style={{ fontSize: 16, fontWeight: 600 }}>{student.name}</div>
                                                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Roll: {student.rollNo}</div>
                                            </div>
                                            <div style={{ padding: "4px 10px", borderRadius: 8, background: sv.bg, color: sv.color, fontSize: 13, fontWeight: 700 }}>
                                                {student.percentage}%
                                            </div>
                                        </div>

                                        {/* Mini score bar */}
                                        <div style={{ height: 4, background: "var(--bg-input)", borderRadius: 99, marginBottom: 12, overflow: "hidden" }}>
                                            <div style={{
                                                width: `${student.percentage}%`, height: "100%", borderRadius: 99,
                                                background: sv.color, transition: "width 0.6s ease",
                                            }} />
                                        </div>

                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--text-muted)" }}>
                                                <span>Grade {student.grade}</span>
                                                <span>Rank #{student.rank}</span>
                                            </div>
                                            <div style={{ padding: "3px 8px", borderRadius: 6, background: sv.bg, color: sv.color, fontSize: 11, fontWeight: 600 }}>
                                                {sv.icon} {sv.label}
                                            </div>
                                        </div>

                                        {/* Quick preview of weak areas */}
                                        {student.weakAreas.length > 0 && (
                                            <div style={{ marginTop: 10, padding: "8px 10px", background: "rgba(239,68,68,0.04)", borderRadius: 6, fontSize: 11, color: "var(--text-muted)" }}>
                                                <span style={{ fontWeight: 600, color: "#ef4444" }}>Needs focus:</span>{" "}
                                                {student.topicBreakdown.filter(t => t.status === "weak").map(t => t.topic).slice(0, 2).join(", ")}
                                                {student.topicBreakdown.filter(t => t.status === "weak").length > 2 && " ..."}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* ═══ STEP 4: DETAILED REPORT ═══ */}
            {step === "report" && selectedStudent && (() => {
                const v = verdictConfig[selectedStudent.overallVerdict];
                return (
                    <div className="animate-fade-in">
                        {/* Student Header */}
                        <div className="card" style={{ padding: 24, marginBottom: 16, borderLeft: `4px solid ${v.color}` }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                                <div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                                        <h2 style={{ fontSize: 20, fontWeight: 700 }}>{selectedStudent.name}</h2>
                                        <div style={{ padding: "4px 12px", borderRadius: 20, background: v.bg, color: v.color, fontSize: 12, fontWeight: 600 }}>
                                            {v.icon} {v.label}
                                        </div>
                                    </div>
                                    <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                                        Class {selectedStudent.class}{selectedStudent.section} • Roll: {selectedStudent.rollNo} • {selectedStudent.subject} • {selectedStudent.examName}
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: 20, textAlign: "center" }}>
                                    <div>
                                        <div style={{ fontSize: 28, fontWeight: 800, color: v.color }}>{selectedStudent.totalScore}</div>
                                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>out of {selectedStudent.maxScore}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 28, fontWeight: 800 }}>{selectedStudent.percentage}%</div>
                                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Percentage</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 28, fontWeight: 800, color: "var(--accent-primary)" }}>{selectedStudent.grade}</div>
                                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Grade</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Topic Performance */}
                        <div className="card" style={{ padding: 24, marginBottom: 16 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>📊 Topic-wise Performance</h3>
                            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>See exactly where attention is needed</p>
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                {selectedStudent.topicBreakdown.map((topic) => {
                                    const pct = Math.round((topic.score / topic.maxScore) * 100);
                                    const sc = topicStatusColor[topic.status];
                                    return (
                                        <div key={topic.topic}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: sc, flexShrink: 0 }} />
                                                    <span style={{ fontSize: 13, fontWeight: 500 }}>{topic.topic}</span>
                                                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>({topic.chapter})</span>
                                                </div>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <span style={{ fontSize: 12, fontWeight: 600, color: sc }}>{topic.score}/{topic.maxScore}</span>
                                                    <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, background: sc + "15", color: sc, fontWeight: 600, textTransform: "uppercase" }}>
                                                        {topic.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <div style={{ height: 6, background: "var(--bg-input)", borderRadius: 99, overflow: "hidden" }}>
                                                <div style={{ width: `${pct}%`, height: "100%", background: sc, borderRadius: 99, transition: "width 0.6s ease" }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Three Panels */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                            <div className="card" style={{ padding: 20, borderTop: "3px solid #22c55e" }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>💪 Strengths</h3>
                                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                                    {selectedStudent.strengths.map((s, i) => (
                                        <li key={i} style={{ fontSize: 12, color: "var(--text-secondary)", padding: "8px 10px", background: "rgba(34,197,94,0.05)", borderRadius: 6, borderLeft: "3px solid #22c55e40", lineHeight: 1.4 }}>{s}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="card" style={{ padding: 20, borderTop: "3px solid #ef4444" }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>🎯 Areas to Concentrate</h3>
                                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                                    {selectedStudent.weakAreas.map((w, i) => (
                                        <li key={i} style={{ fontSize: 12, color: "var(--text-secondary)", padding: "8px 10px", background: "rgba(239,68,68,0.05)", borderRadius: 6, borderLeft: "3px solid #ef444440", lineHeight: 1.4 }}>{w}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="card" style={{ padding: 20, borderTop: "3px solid #6366f1" }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>📋 AI Recommendations</h3>
                                <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                                    {selectedStudent.recommendations.map((r, i) => (
                                        <li key={i} style={{ fontSize: 12, color: "var(--text-secondary)", padding: "8px 10px", background: "rgba(99,102,241,0.05)", borderRadius: 6, borderLeft: "3px solid #6366f140", lineHeight: 1.4, display: "flex", gap: 8 }}>
                                            <span style={{ fontWeight: 700, color: "var(--accent-primary)", flexShrink: 0 }}>{i + 1}.</span>{r}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </div>

                        {/* Performance Trend */}
                        <div className="card" style={{ padding: 24, marginBottom: 16 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>📈 Performance Trend</h3>
                            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Track progress across past exams</p>
                            <div style={{ display: "flex", alignItems: "flex-end", gap: 0, height: 180 }}>
                                {selectedStudent.examHistory.map((exam) => {
                                    const pct = (exam.score / exam.maxScore) * 100;
                                    const barColor = pct >= 75 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
                                    return (
                                        <div key={exam.exam} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                                            <span style={{ fontSize: 11, fontWeight: 600, color: barColor }}>{Math.round(pct)}%</span>
                                            <div style={{
                                                width: "60%", height: `${pct * 1.4}px`,
                                                background: `linear-gradient(to top, ${barColor}, ${barColor}90)`,
                                                borderRadius: "6px 6px 0 0", minHeight: 10, transition: "height 0.6s ease",
                                            }} />
                                            <div style={{ fontSize: 10, color: "var(--text-muted)", textAlign: "center" }}>
                                                <div style={{ fontWeight: 500 }}>{exam.exam}</div>
                                                <div>{exam.score}/{exam.maxScore}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                            <button className="btn-primary">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v8m0 0l-3-3m3 3l3-3M2 11v2h10v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                Download Report (PDF)
                            </button>
                            <button className="btn-secondary">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3h10M2 7h10M2 11h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
                                Share with Parent
                            </button>
                            <button className="btn-secondary">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.3" /><path d="M7 4v3l2 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
                                Schedule Remedial Class
                            </button>
                        </div>
                    </div>
                );
            })()}

            {/* Back button */}
            {step !== "class" && (
                <div style={{ marginTop: 20 }}>
                    <button className="btn-secondary" onClick={goBack}>← Back</button>
                </div>
            )}
        </div>
    );
}
