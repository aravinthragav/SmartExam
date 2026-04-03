"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { getStudents, StudentRecord } from "@/lib/studentStore";
import { api } from "@/lib/api";

/* ── Types ── */
type UploadStep = "class" | "section" | "student" | "exam" | "upload";

interface StudentInfo {
    id: string;
    name: string;
    rollNo: string;
    submissionStatus: "not_submitted" | "submitted" | "graded";
}

interface ExamInfo {
    id: string;
    name: string;
    total_marks: number;
    created_at: string;
}

const submissionConfig: Record<string, { bg: string; color: string; label: string; icon: string }> = {
    not_submitted: { bg: "rgba(156,163,175,0.1)", color: "#9ca3af", label: "Not Submitted", icon: "○" },
    submitted: { bg: "rgba(245,158,11,0.1)", color: "#f59e0b", label: "Submitted", icon: "◐" },
    graded: { bg: "rgba(34,197,94,0.1)", color: "#22c55e", label: "Graded", icon: "●" },
};

const stepConfig: { key: UploadStep; label: string; number: number }[] = [
    { key: "class", label: "Select Class", number: 1 },
    { key: "section", label: "Select Section", number: 2 },
    { key: "student", label: "Select Student", number: 3 },
    { key: "exam", label: "Select Exam Key", number: 4 },
    { key: "upload", label: "Upload & Grade", number: 5 },
];

/* ── Component ── */
export default function UploadPapersPage() {
    const [step, setStep] = useState<UploadStep>("class");
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedStudent, setSelectedStudent] = useState<StudentInfo | null>(null);
    const [selectedExam, setSelectedExam] = useState<ExamInfo | null>(null);
    
    // Data
    const [allStudents, setAllStudents] = useState<StudentRecord[]>([]);
    const [allExams, setAllExams] = useState<ExamInfo[]>([]);
    
    // Status
    const [uploading, setUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const [processingStage, setProcessingStage] = useState<"Uploading" | "OCR Processing" | "AI Evaluation" | "Finalizing" | null>(null);
    const [resultData, setResultData] = useState<any>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const load = async () => {
            const students = await getStudents();
            setAllStudents(students.filter((s) => s.status === "Active"));
            
            try {
                const examsRes = await api.get<any[]>('/exams');
                setAllExams(examsRes.map(e => ({
                    id: e.id,
                    name: e.name,
                    total_marks: e.total_marks,
                    created_at: e.created_at
                })));
            } catch (err) {
                console.error("Failed to load exams", err);
            }
        };
        load();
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

    const students: StudentInfo[] = allStudents
        .filter((s) => s.class === selectedClass && s.section === selectedSection)
        .map((s) => ({ id: s.id, name: s.name, rollNo: s.rollNo, submissionStatus: "not_submitted" as const }));

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && selectedStudent && selectedExam) {
            await performUpload(file);
        }
    };

    const performUpload = async (file: File) => {
        setUploading(true);
        setProcessingStage("Uploading");
        
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("exam_id", selectedExam!.id);
            formData.append("student_id", selectedStudent!.id);
            
            // Artificial delay for UX
            await new Promise(r => setTimeout(r, 1000));
            setProcessingStage("OCR Processing");
            await new Promise(r => setTimeout(r, 1000));
            setProcessingStage("AI Evaluation");
            
            // Actual API call
            const res = await fetch("http://localhost:8000/api/v1/evaluations/upload", {
                method: "POST",
                headers: {
                    // Assuming token is in localStorage for Authorization
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: formData
            });
            
            if (!res.ok) throw new Error(await res.text());
            
            const data = await res.json();
            setResultData(data);
            
            setProcessingStage("Finalizing");
            await new Promise(r => setTimeout(r, 500));
            
            setUploaded(true);
            setProcessingStage(null);
            
        } catch (err) {
            console.error("Upload failed", err);
            setProcessingStage(null);
            alert("Failed to grade paper: " + err);
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const currentIdx = stepConfig.findIndex((s) => s.key === step);

    const goBack = () => {
        if (step === "section") { setStep("class"); setSelectedSection(""); }
        else if (step === "student") { setStep("section"); setSelectedStudent(null); }
        else if (step === "exam") { setStep("student"); setSelectedExam(null); }
        else if (step === "upload") { setStep("exam"); setSelectedExam(null); setUploading(false); setUploaded(false); setResultData(null); }
    };

    return (
        <div className="animate-fade-in" style={{ paddingBottom: 60 }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Upload & Grade Paper</h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Automatically grade handwritten or typed student pdfs against marking schemes.</p>
            </div>

            {/* Stepper */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: 28, gap: 0, overflowX: 'auto', paddingBottom: 10 }}>
                {stepConfig.map((s, i) => {
                    const isActive = s.key === step;
                    const isCompleted = i < currentIdx;
                    return (
                        <div key={s.key} style={{ display: "flex", alignItems: "center", flex: i < stepConfig.length - 1 ? 1 : undefined, minWidth: 100 }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                                <div style={{
                                    width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 13, fontWeight: 700,
                                    background: isActive ? "var(--accent-gradient)" : isCompleted ? "var(--success)" : "var(--bg-input)",
                                    color: isActive || isCompleted ? "white" : "var(--text-muted)",
                                }}>
                                    {isCompleted ? "✓" : s.number}
                                </div>
                                <span style={{ fontSize: 11, fontWeight: isActive ? 600 : 400, whiteSpace: "nowrap", color: isActive ? "var(--text-primary)" : "var(--text-muted)" }}>
                                    {s.label}
                                </span>
                            </div>
                            {i < stepConfig.length - 1 && (
                                <div style={{ flex: 1, height: 2, marginBottom: 20, margin: '0 8px', background: isCompleted ? "var(--success)" : "var(--bg-input)" }} />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* STEP 1: CLASS */}
            {step === "class" && (
                <div className="card-premium animate-slide-up">
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Select Class</h2>
                    {classes.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
                            <div style={{ fontSize: 40, marginBottom: 12 }}>🏫</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>No Students Found</h3>
                            <p style={{ fontSize: 13 }}>You must enroll students before you can grade their papers.</p>
                            <a href="/dashboard/students" className="btn-premium btn-premium-primary" style={{ display: "inline-block", marginTop: 16, textDecoration: "none" }}>Go to Student Management</a>
                        </div>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                            {classes.map((cls) => (
                                <button key={cls} onClick={() => { setSelectedClass(cls); setStep("section"); }}
                                    style={{ padding: "24px 16px", borderRadius: "12px", border: "1px solid var(--border-subtle)", background: "rgba(255,255,255,0.02)", color: "var(--accent-primary)", cursor: "pointer", fontSize: 24, fontWeight: 800 }}>
                                    {cls}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 2: SECTION */}
            {step === "section" && (
                <div className="card-premium animate-slide-up">
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Select Section</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
                        {(sectionsByClass[selectedClass] || []).map((sec) => (
                            <button key={sec} onClick={() => { setSelectedSection(sec); setStep("student"); }}
                                style={{ padding: "24px 16px", borderRadius: "12px", border: "1px solid var(--border-subtle)", background: "rgba(255,255,255,0.02)", color: "var(--accent-primary)", cursor: "pointer", fontSize: 24, fontWeight: 800 }}>
                                {sec}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 3: STUDENT LIST */}
            {step === "student" && (
                <div className="card-premium animate-slide-up">
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Select Identity Profile</h2>
                    
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
                        {students.map((student) => (
                            <div key={student.id} onClick={() => { setSelectedStudent(student); setStep("exam"); }}
                                style={{ padding: "16px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", cursor: "pointer" }}>
                                <div style={{ fontWeight: 700 }}>{student.name}</div>
                                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Roll No: {student.rollNo}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* STEP 4: EXAM KEY */}
            {step === "exam" && (
                <div className="card-premium animate-slide-up">
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Select Exam Template to Grade Against</h2>
                    {allExams.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 30 }}>No generated exams found. Generate a Question Paper first!</div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {allExams.map((exam) => (
                                <div key={exam.id} onClick={() => { setSelectedExam(exam); setStep("upload"); }}
                                    style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(99,102,241,0.03)", border: "1px solid var(--border-subtle)", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <div style={{ fontWeight: 800, color: "var(--accent-primary)" }}>{exam.name}</div>
                                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Created: {new Date(exam.created_at).toLocaleDateString()}</div>
                                    </div>
                                    <div style={{ fontWeight: 700 }}>{exam.total_marks} Marks</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 5: UPLOAD & EVALUATE */}
            {step === "upload" && selectedStudent && selectedExam && (
                <div className="animate-slide-up">
                    <div className="card-premium" style={{ marginBottom: 16 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700 }}>Ready to Grade: {selectedStudent.name}</h3>
                        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Target Exam: {selectedExam.name}</p>
                    </div>

                    <div className="card-premium" style={{ textAlign: "center", padding: 60, border: uploaded ? "2px solid var(--success)" : "2px dashed var(--border-subtle)" }}>
                        {uploaded ? (
                            <div className="animate-fade-in">
                                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(34,197,94,0.1)", color: "var(--success)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 16px" }}>✓</div>
                                <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, color: "var(--success)" }}>Score: {resultData?.score} / {resultData?.max}</h3>
                                <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24 }}>Paper processed & safely recorded!</p>
                                
                                {resultData?.areas_to_improve && resultData.areas_to_improve.length > 0 && (
                                    <div style={{ background: "rgba(255,255,255,0.02)", padding: 20, borderRadius: 12, textAlign: "left", marginBottom: 24 }}>
                                        <h4 style={{ margin: "0 0 12px 0", fontSize: 14, color: "var(--error)" }}>Areas to Improve Detections:</h4>
                                        <ul style={{ margin: 0, paddingLeft: 20, color: "var(--text-secondary)", fontSize: 13 }}>
                                            {resultData.areas_to_improve.map((note: string, idx: number) => (
                                                <li key={idx} style={{ marginBottom: 6 }}>{note}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                
                                <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
                                    <button className="btn-premium btn-premium-secondary" onClick={() => { setStep("exam"); setUploaded(false); setResultData(null); }}>Re-Evaluate</button>
                                    <button className="btn-premium btn-premium-primary" onClick={() => { setStep("student"); setSelectedStudent(null); setSelectedExam(null); setUploaded(false); setResultData(null); }}>Next Student</button>
                                </div>
                            </div>
                        ) : uploading ? (
                            <div className="animate-fade-in">
                                <div className="spinner" style={{ width: 40, height: 40, margin: "0 auto 20px" }}></div>
                                <h3 style={{ fontSize: 18, fontWeight: 700 }}>{processingStage}</h3>
                                <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>This may take upwards of 30 seconds for heavy exams.</p>
                            </div>
                        ) : (
                            <>
                                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(99,102,241,0.1)", color: "var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                </div>
                                <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Drop Student Paper</h3>
                                <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 24, maxWidth: 300, margin: "0 auto 24px" }}>Select a scanned PDF depicting the student's answer sheet.</p>
                                
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} accept=".pdf" />
                                <button className="btn-premium btn-premium-primary" onClick={handleBrowseClick}>Browse Secure File</button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {step !== "class" && (
                <div style={{ marginTop: 20 }}><button className="btn-premium btn-premium-secondary" onClick={goBack}>Go Back</button></div>
            )}
        </div>
    );
}
