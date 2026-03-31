"use client";

import { useState, useEffect } from "react";
import { api, apiRequest } from "@/lib/api";

/* ── Step Configuration ── */
type Step = "class" | "section" | "subject" | "textbook" | "chapters" | "generate";

const steps: { key: Step; label: string; number: number }[] = [
    { key: "class", label: "Select Class", number: 1 },
    { key: "section", label: "Select Section", number: 2 },
    { key: "subject", label: "Select Subject", number: 3 },
    { key: "textbook", label: "Select Textbook", number: 4 },
    { key: "chapters", label: "Select Chapters", number: 5 },
    { key: "generate", label: "Generate Paper", number: 6 },
];

/* ── Types ── */
interface ClassOption {
    id: string;
    name: string;
}

interface SubjectOption {
    id: string;
    name: string;
}

interface TextbookOption {
    id: string;
    title: string;
    status: string;
}

interface LessonOption {
    id: string;
    title: string;
    content_text: string | null;
}

interface ChapterOption {
    id: string;
    title: string;
    lessons: LessonOption[];
}

/* ── Paper Configuration ── */
interface PaperConfig {
    totalMarks: number;
    duration: number; // minutes
    questionTypes: { type: string; count: number; marksEach: number }[];
    difficulty: "easy" | "medium" | "hard" | "mixed";
}

const defaultConfig: PaperConfig = {
    totalMarks: 100,
    duration: 180,
    questionTypes: [
        { type: "Section A — Remembering & Understanding (1 mark)", count: 5, marksEach: 1 },
        { type: "Section B — Applying & Analyzing (3 marks)", count: 5, marksEach: 3 },
        { type: "Section C — Evaluating & Creating (5 marks)", count: 3, marksEach: 5 },
    ],
    difficulty: "mixed",
};

/* ── Question Paper Generator Page ── */
export default function GeneratePaperPage() {
    const [currentStep, setCurrentStep] = useState<Step>("class");

    // Dynamic Data States
    const [classList, setClassList] = useState<ClassOption[]>([]);
    const [sectionList, setSectionList] = useState<any[]>([]);
    const [subjectList, setSubjectList] = useState<SubjectOption[]>([]);
    const [textbookList, setTextbookList] = useState<TextbookOption[]>([]);
    const [chapterList, setChapterList] = useState<ChapterOption[]>([]);
    const [loading, setLoading] = useState(false);

    // Selections
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [selectedSection, setSelectedSection] = useState<string>("");
    const [selectedSubject, setSelectedSubject] = useState<string>("");
    const [selectedTextbook, setSelectedTextbook] = useState<string>("");
    const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set());
    const [selectedLessons, setSelectedLessons] = useState<Set<string>>(new Set());

    const [config, setConfig] = useState<PaperConfig>(defaultConfig);
    const [generating, setGenerating] = useState(false);
    const [generated, setGenerated] = useState(false);
    const [paperResult, setPaperResult] = useState<any>(null);

    const currentStepIndex = steps.findIndex((s) => s.key === currentStep);

    // ── Fetch Initial Data ──
    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const data = await api.get<any[]>("/classes");
                setClassList(data.map(c => ({ id: c.id, name: c.name })));
            } catch (err) {
                console.error("Failed to fetch classes:", err);
            }
        };
        fetchClasses();
    }, []);

    // ── Fetch Sections & Subjects when Class changes ──
    useEffect(() => {
        if (!selectedClass) return;
        const fetchClassData = async () => {
            try {
                const [secs, subjs] = await Promise.all([
                    api.get<any[]>(`/classes/${selectedClass}/sections`),
                    api.get<any[]>(`/subjects?class_id=${selectedClass}`)
                ]);
                setSectionList(secs);
                setSubjectList(subjs.map(s => ({ id: s.id, name: s.name })));
            } catch (err) {
                console.error("Failed to fetch class data:", err);
            }
        };
        fetchClassData();
    }, [selectedClass]);

    // ── Fetch Textbooks when Subject changes ──
    useEffect(() => {
        if (!selectedSubject) return;
        const fetchTextbooks = async () => {
            setLoading(true);
            try {
                const data = await api.get<any[]>(`/textbooks?subject_id=${selectedSubject}&class_id=${selectedClass}`);
                setTextbookList(data.map(t => ({ id: t.id, title: t.title, status: t.status })));
            } catch (err) {
                console.error("Failed to fetch textbooks:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTextbooks();
    }, [selectedSubject, selectedClass]);

    // ── Fetch Chapters when Textbook changes ──
    useEffect(() => {
        if (!selectedTextbook) return;
        const fetchChapters = async () => {
            setLoading(true);
            try {
                const data = await api.get<any[]>(`/textbooks/${selectedTextbook}/chapters`);
                const fullChapters = await Promise.all(data.map(async (ch) => {
                    const lessons = await api.get<any[]>(`/textbooks/${selectedTextbook}/chapters/${ch.id}/lessons`);
                    return { ...ch, lessons };
                }));
                setChapterList(fullChapters);
            } catch (err) {
                console.error("Failed to fetch chapters:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchChapters();
    }, [selectedTextbook]);

    const canProceed = () => {
        switch (currentStep) {
            case "class": return selectedClass !== "";
            case "section": return selectedSection !== "";
            case "subject": return selectedSubject !== "";
            case "textbook": return selectedTextbook !== "";
            case "chapters": return selectedChapters.size > 0;
            case "generate": return true;
        }
    };

    const goNext = () => {
        const idx = currentStepIndex;
        if (idx < steps.length - 1) setCurrentStep(steps[idx + 1].key);
    };

    const goBack = () => {
        const idx = currentStepIndex;
        if (idx > 0) setCurrentStep(steps[idx - 1].key);
    };

    const toggleChapter = (chapterId: string, lessons: LessonOption[]) => {
        setSelectedChapters((prev) => {
            const next = new Set(prev);
            if (next.has(chapterId)) {
                next.delete(chapterId);
                // Remove associated lessons
                setSelectedLessons((sl) => {
                    const nsl = new Set(sl);
                    lessons.forEach((l) => nsl.delete(l.id));
                    return nsl;
                });
            } else {
                next.add(chapterId);
                // Add all lessons by default
                setSelectedLessons((sl) => {
                    const nsl = new Set(sl);
                    lessons.forEach((l) => nsl.add(l.id));
                    return nsl;
                });
            }
            return next;
        });
    };

    const toggleLesson = (chapterId: string, lessonId: string) => {
        setSelectedLessons((prev) => {
            const next = new Set(prev);
            if (next.has(lessonId)) next.delete(lessonId);
            else next.add(lessonId);
            return next;
        });
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            // Aggregate content_text from selected lessons
            const selectedTopicNames: string[] = [];
            let materialText = "";

            chapterList.forEach(ch => {
                ch.lessons.forEach(l => {
                    if (selectedLessons.has(l.id)) {
                        selectedTopicNames.push(l.title);
                        if (l.content_text) {
                            materialText += `\n\n### ${l.title}\n${l.content_text}`;
                        }
                    }
                });
            });

            const payload = {
                subject: subjectList.find(s => s.id === selectedSubject)?.name || "Subject",
                class_name: classList.find(c => c.id === selectedClass)?.name || "Class",
                selected_topics: selectedTopicNames,
                total_marks: config.totalMarks,
                duration_min: config.duration,
                difficulty: config.difficulty,
                school_name: "Smart Exam Academy",
                material_text: materialText
            };

            const result = await api.post<any>("/generate-paper", payload);
            setPaperResult(result);
            setGenerating(false);
            setGenerated(true);
        } catch (err) {
            console.error("Generation failed:", err);
            setGenerating(false);
            alert("Failed to generate paper. Please check console.");
        }
    };

    const handleDownload = async () => {
        if (!paperResult) return;
        try {
            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
            const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
            const response = await fetch(`${BASE_URL}/generate-paper/download`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
                },
                body: JSON.stringify(paperResult),
            });
            if (!response.ok) {
                throw new Error(`Download failed with status ${response.status}`);
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            const subjectName = subjectList.find(s => s.id === selectedSubject)?.name || "Exam";
            a.download = `QuestionPaper_${subjectName}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Download failed:", err);
            alert("Failed to download PDF. Please check the console for details.");
        }
    };

    const availableChapters = chapterList;

    return (
        <div className="animate-fade-in">
            {/* Page Header */}
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    Generate Question Paper
                </h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Select class, section, subject, and chapters to generate an AI-powered question paper from your textbooks
                </p>
            </div>

            {/* Step Progress Bar */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: 32,
                    gap: 0,
                }}
            >
                {steps.map((step, i) => {
                    const isActive = step.key === currentStep;
                    const isCompleted = i < currentStepIndex;
                    const isFuture = i > currentStepIndex;

                    return (
                        <div
                            key={step.key}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                flex: i < steps.length - 1 ? 1 : undefined,
                            }}
                        >
                            {/* Step Circle */}
                            <div
                                onClick={() => {
                                    if (isCompleted) setCurrentStep(step.key);
                                }}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    gap: 6,
                                    cursor: isCompleted ? "pointer" : "default",
                                    minWidth: 80,
                                }}
                            >
                                <div
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: 14,
                                        fontWeight: 700,
                                        background: isActive
                                            ? "var(--accent-gradient)"
                                            : isCompleted
                                                ? "var(--success)"
                                                : "var(--bg-input)",
                                        color: isActive || isCompleted ? "white" : "var(--text-muted)",
                                        border: isActive
                                            ? "2px solid var(--accent-primary)"
                                            : "2px solid transparent",
                                        transition: "all var(--transition-base)",
                                        boxShadow: isActive ? "var(--shadow-glow)" : "none",
                                    }}
                                >
                                    {isCompleted ? "✓" : step.number}
                                </div>
                                <span
                                    style={{
                                        fontSize: 11,
                                        fontWeight: isActive ? 600 : 400,
                                        color: isActive
                                            ? "var(--text-primary)"
                                            : isFuture
                                                ? "var(--text-muted)"
                                                : "var(--text-secondary)",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {step.label}
                                </span>
                            </div>

                            {/* Connector Line */}
                            {i < steps.length - 1 && (
                                <div
                                    style={{
                                        flex: 1,
                                        height: 2,
                                        background: isCompleted
                                            ? "var(--success)"
                                            : "var(--bg-input)",
                                        marginBottom: 22,
                                        marginLeft: 4,
                                        marginRight: 4,
                                        transition: "background var(--transition-base)",
                                    }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Step Content */}
            <div
                className="card"
                style={{ padding: 28, minHeight: 350 }}
            >
                {/* STEP 1: Class Selection */}
                {currentStep === "class" && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Select Class
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                            Choose the class for which you want to generate the question paper
                        </p>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
                            {classList.map((cls) => (
                                <button
                                    key={cls.id}
                                    onClick={() => { setSelectedClass(cls.id); goNext(); }}
                                    style={{
                                        padding: "20px 16px",
                                        borderRadius: "var(--radius-md)",
                                        border: "2px solid",
                                        borderColor: selectedClass === cls.id ? "var(--accent-primary)" : "var(--border-subtle)",
                                        background: selectedClass === cls.id ? "rgba(99,102,241,0.1)" : "var(--bg-input)",
                                        color: selectedClass === cls.id ? "var(--accent-primary-hover)" : "var(--text-primary)",
                                        cursor: "pointer",
                                        fontSize: 20,
                                        fontWeight: 700,
                                        fontFamily: "inherit",
                                        textAlign: "center",
                                        transition: "all var(--transition-fast)",
                                    }}
                                >
                                    {cls.name}
                                    <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 4 }}>
                                        Class
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 2: Section Selection */}
                {currentStep === "section" && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Select Section
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                            Class {classList.find(c => c.id === selectedClass)?.name} — Choose the section
                        </p>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
                            {sectionList.map((sec) => (
                                <button
                                    key={sec.id}
                                    onClick={() => { setSelectedSection(sec.id); goNext(); }}
                                    style={{
                                        padding: "20px 16px",
                                        borderRadius: "var(--radius-md)",
                                        border: "2px solid",
                                        borderColor: selectedSection === sec.id ? "var(--accent-primary)" : "var(--border-subtle)",
                                        background: selectedSection === sec.id ? "rgba(99,102,241,0.1)" : "var(--bg-input)",
                                        color: selectedSection === sec.id ? "var(--accent-primary-hover)" : "var(--text-primary)",
                                        cursor: "pointer",
                                        fontSize: 22,
                                        fontWeight: 700,
                                        fontFamily: "inherit",
                                        textAlign: "center",
                                        transition: "all var(--transition-fast)",
                                    }}
                                >
                                    {sec.name}
                                    <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)", marginTop: 4 }}>
                                        Section
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 3: Subject Selection */}
                {currentStep === "subject" && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Select Subject
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                            Class {classList.find(c => c.id === selectedClass)?.name}{sectionList.find(s => s.id === selectedSection)?.name} — Choose the subject
                        </p>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
                            {subjectList.map((subj) => (
                                <button
                                    key={subj.id}
                                    onClick={() => { setSelectedSubject(subj.id); goNext(); }}
                                    style={{
                                        padding: "18px 16px",
                                        borderRadius: "var(--radius-md)",
                                        border: "2px solid",
                                        borderColor: selectedSubject === subj.id ? "var(--accent-primary)" : "var(--border-subtle)",
                                        background: selectedSubject === subj.id ? "rgba(99,102,241,0.1)" : "var(--bg-input)",
                                        color: selectedSubject === subj.id ? "var(--accent-primary-hover)" : "var(--text-primary)",
                                        cursor: "pointer",
                                        fontSize: 14,
                                        fontWeight: 600,
                                        fontFamily: "inherit",
                                        textAlign: "center",
                                        transition: "all var(--transition-fast)",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 10,
                                        justifyContent: "center",
                                    }}
                                >
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0 }}>
                                        <rect x="2" y="1" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.3" />
                                        <path d="M6 5h6M6 8h6M6 11h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                    </svg>
                                    {subj.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 4: Textbook Selection */}
                {currentStep === "textbook" && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Select Textbook
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                            Pick the textbook to extract questions from
                        </p>
                        {loading && <div style={{ textAlign: "center", padding: 40 }}>Loading textbooks...</div>}
                        {!loading && textbookList.length === 0 && (
                            <div style={{ textAlign: "center", padding: 40, border: "2px dashed var(--border-subtle)", borderRadius: 12 }}>
                                <p style={{ color: "var(--text-muted)" }}>No textbooks found for this subject.</p>
                                <button className="btn-secondary" style={{ marginTop: 12 }} onClick={() => setCurrentStep("subject")}>Go Back</button>
                            </div>
                        )}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
                            {textbookList.map((tb) => (
                                <button
                                    key={tb.id}
                                    onClick={() => { setSelectedTextbook(tb.id); goNext(); }}
                                    style={{
                                        padding: "16px",
                                        borderRadius: "var(--radius-md)",
                                        border: "2px solid",
                                        borderColor: selectedTextbook === tb.id ? "var(--accent-primary)" : "var(--border-subtle)",
                                        background: selectedTextbook === tb.id ? "rgba(99,102,241,0.1)" : "var(--bg-input)",
                                        color: selectedTextbook === tb.id ? "var(--accent-primary-hover)" : "var(--text-primary)",
                                        cursor: "pointer",
                                        fontSize: 14,
                                        fontWeight: 600,
                                        fontFamily: "inherit",
                                        textAlign: "left",
                                        transition: "all var(--transition-fast)",
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 8,
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                            <path d="M4 4h12v12H4V4z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            {tb.title}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-muted)" }}>
                                        Status: {tb.status}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 5: Chapter & Lesson Selection */}
                {currentStep === "chapters" && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                            Select Chapters & Lessons
                        </h2>
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                            Pick the chapters and specific lessons to include in the paper
                        </p>

                        {loading && <div style={{ textAlign: "center", padding: 40 }}>Loading chapters...</div>}

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {chapterList.map((chapter) => {
                                const isSelected = selectedChapters.has(chapter.id);
                                return (
                                    <div key={chapter.id}>
                                        {/* Chapter Toggle */}
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 12,
                                                padding: "14px 16px",
                                                borderRadius: isSelected ? "var(--radius-md) var(--radius-md) 0 0" : "var(--radius-md)",
                                                background: isSelected ? "rgba(99,102,241,0.08)" : "var(--bg-input)",
                                                border: "1px solid",
                                                borderColor: isSelected ? "var(--accent-primary)" : "var(--border-subtle)",
                                                cursor: "pointer",
                                                transition: "all var(--transition-fast)",
                                            }}
                                            onClick={() => toggleChapter(chapter.id, chapter.lessons)}
                                        >
                                            {/* Checkbox */}
                                            <div
                                                style={{
                                                    width: 20,
                                                    height: 20,
                                                    borderRadius: 4,
                                                    border: "2px solid",
                                                    borderColor: isSelected ? "var(--accent-primary)" : "var(--border-primary)",
                                                    background: isSelected ? "var(--accent-primary)" : "transparent",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    transition: "all var(--transition-fast)",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {isSelected && (
                                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                        <path d="M2.5 6l2.5 2.5 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </div>
                                            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>
                                                {chapter.title}
                                            </span>
                                            <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>
                                                {chapter.lessons.length} lessons
                                            </span>
                                        </div>

                                        {/* Lessons */}
                                        {isSelected && (
                                            <div
                                                className="animate-fade-in"
                                                style={{
                                                    background: "var(--bg-card)",
                                                    border: "1px solid var(--border-subtle)",
                                                    borderTop: "none",
                                                    borderRadius: "0 0 var(--radius-md) var(--radius-md)",
                                                    padding: "8px 0",
                                                }}
                                            >
                                                {chapter.lessons.map((lesson) => {
                                                    const isLessonSelected = selectedLessons.has(lesson.id);
                                                    return (
                                                        <div
                                                            key={lesson.id}
                                                            onClick={() => toggleLesson(chapter.id, lesson.id)}
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 10,
                                                                padding: "8px 16px 8px 48px",
                                                                cursor: "pointer",
                                                                transition: "background var(--transition-fast)",
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.currentTarget.style.background = "var(--bg-card-hover)";
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.currentTarget.style.background = "transparent";
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    width: 16,
                                                                    height: 16,
                                                                    borderRadius: 3,
                                                                    border: "1.5px solid",
                                                                    borderColor: isLessonSelected ? "var(--accent-primary)" : "var(--border-primary)",
                                                                    background: isLessonSelected ? "var(--accent-primary)" : "transparent",
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    justifyContent: "center",
                                                                    transition: "all var(--transition-fast)",
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                {isLessonSelected && (
                                                                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                                                        <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                                    </svg>
                                                                )}
                                                            </div>
                                                            <span style={{ fontSize: 13, color: isLessonSelected ? "var(--text-primary)" : "var(--text-secondary)" }}>
                                                                {lesson.title}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {selectedChapters.size > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                <div
                                    style={{
                                        marginTop: 16,
                                        padding: "10px 14px",
                                        borderRadius: "var(--radius-sm)",
                                        background: "var(--info-bg)",
                                        fontSize: 12,
                                        color: "var(--info)",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                    }}
                                >
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2" />
                                        <path d="M7 4.5v3M7 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                                    </svg>
                                    {selectedChapters.size} chapter{selectedChapters.size > 1 ? "s" : ""} and{" "}
                                    {selectedLessons.size} lesson{selectedLessons.size !== 1 ? "s" : ""} selected
                                </div>
                                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                    <button className="btn-primary" onClick={goNext} style={{ padding: "10px 24px" }}>
                                        Continue to Settings →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* STEP 5: Generate Paper */}
                {currentStep === "generate" && (
                    <div className="animate-fade-in">
                        {!generated ? (
                            <>
                                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                                    Configure & Generate
                                </h2>
                                <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                                    {classList.find(c => c.id === selectedClass)?.name}{sectionList.find(s => s.id === selectedSection)?.name} • {subjectList.find(s => s.id === selectedSubject)?.name} • {selectedChapters.size} chapters
                                </p>

                                {/* Summary Card */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "1fr 1fr",
                                        gap: 16,
                                        marginBottom: 24,
                                    }}
                                >
                                    <div style={{ background: "var(--bg-input)", borderRadius: "var(--radius-md)", padding: 20 }}>
                                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>Paper Configuration</div>
                                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Total Marks</span>
                                                <input
                                                    type="number"
                                                    value={config.totalMarks}
                                                    onChange={(e) => setConfig({ ...config, totalMarks: Number(e.target.value) })}
                                                    style={{
                                                        width: 70,
                                                        padding: "6px 10px",
                                                        background: "var(--bg-card)",
                                                        border: "1px solid var(--border-subtle)",
                                                        borderRadius: 6,
                                                        color: "var(--text-primary)",
                                                        fontSize: 13,
                                                        fontFamily: "inherit",
                                                        textAlign: "center",
                                                        outline: "none",
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Duration (min)</span>
                                                <input
                                                    type="number"
                                                    value={config.duration}
                                                    onChange={(e) => setConfig({ ...config, duration: Number(e.target.value) })}
                                                    style={{
                                                        width: 70,
                                                        padding: "6px 10px",
                                                        background: "var(--bg-card)",
                                                        border: "1px solid var(--border-subtle)",
                                                        borderRadius: 6,
                                                        color: "var(--text-primary)",
                                                        fontSize: 13,
                                                        fontFamily: "inherit",
                                                        textAlign: "center",
                                                        outline: "none",
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Difficulty</span>
                                                <select
                                                    value={config.difficulty}
                                                    onChange={(e) => setConfig({ ...config, difficulty: e.target.value as PaperConfig["difficulty"] })}
                                                    style={{
                                                        padding: "6px 10px",
                                                        background: "var(--bg-card)",
                                                        border: "1px solid var(--border-subtle)",
                                                        borderRadius: 6,
                                                        color: "var(--text-primary)",
                                                        fontSize: 13,
                                                        fontFamily: "inherit",
                                                        outline: "none",
                                                    }}
                                                >
                                                    <option value="easy">Easy</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="hard">Hard</option>
                                                    <option value="mixed">Mixed</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Question Type Breakdown */}
                                    <div style={{ background: "var(--bg-input)", borderRadius: "var(--radius-md)", padding: 20 }}>
                                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>Question Types</div>
                                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                            {config.questionTypes.map((qt, i) => (
                                                <div
                                                    key={qt.type}
                                                    style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "center",
                                                        fontSize: 13,
                                                    }}
                                                >
                                                    <span style={{ color: "var(--text-secondary)" }}>{qt.type}</span>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                                        <input
                                                            type="number"
                                                            value={qt.count}
                                                            readOnly
                                                            style={{
                                                                width: 45,
                                                                padding: "4px 6px",
                                                                background: "var(--bg-card)",
                                                                border: "1px solid var(--border-subtle)",
                                                                borderRadius: 4,
                                                                color: "var(--text-muted)",
                                                                fontSize: 12,
                                                                fontFamily: "inherit",
                                                                textAlign: "center",
                                                                outline: "none",
                                                                cursor: "default",
                                                            }}
                                                        />
                                                        <span style={{ color: "var(--text-muted)", fontSize: 11 }}>
                                                            × {qt.marksEach}m
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                            <div
                                                style={{
                                                    borderTop: "1px solid var(--border-subtle)",
                                                    paddingTop: 8,
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    fontSize: 13,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                <span>Total</span>
                                                <span className="gradient-text">
                                                    {config.questionTypes.reduce((s, q) => s + q.count * q.marksEach, 0)} marks
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    className="btn-primary"
                                    onClick={handleGenerate}
                                    disabled={generating}
                                    style={{
                                        padding: "14px 32px",
                                        fontSize: 15,
                                        opacity: generating ? 0.7 : 1,
                                    }}
                                >
                                    {generating ? (
                                        <>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: "spin 1s linear infinite" }}>
                                                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="32" strokeDashoffset="8" />
                                            </svg>
                                            Generating with AI...
                                        </>
                                    ) : (
                                        <>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <path d="M8 2l1.5 4H14l-3.5 2.5 1.5 4L8 10l-4 2.5 1.5-4L2 6h4.5L8 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                                            </svg>
                                            Generate Question Paper
                                        </>
                                    )}
                                </button>
                            </>
                        ) : (
                            /* Generated Success State */
                            <div style={{ textAlign: "center", padding: "40px 0" }}>
                                <div
                                    style={{
                                        width: 72,
                                        height: 72,
                                        borderRadius: "50%",
                                        background: "var(--success-bg)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        margin: "0 auto 20px",
                                    }}
                                >
                                    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                                        <path d="M10 18l5 5 11-11" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
                                    Question Paper Generated!
                                </h2>
                                <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24, maxWidth: 480, margin: "0 auto 24px" }}>
                                    {paperResult?.exam_identity?.subject} • {paperResult?.exam_identity?.grade} • {paperResult?.constraints?.total_marks} marks
                                </p>
                                <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                                    <button className="btn-primary" onClick={handleDownload}>
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                            <path d="M7 1v8m0 0l-3-3m3 3l3-3M2 11v2h10v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        Download PDF
                                    </button>
                                    <button className="btn-secondary" onClick={() => console.log(paperResult)}>
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.3" />
                                            <path d="M7 4v3l2 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                        </svg>
                                        View JSON (Console)
                                    </button>
                                    <button
                                        className="btn-secondary"
                                        onClick={() => {
                                            setGenerated(false);
                                            setPaperResult(null);
                                            setCurrentStep("class");
                                            setSelectedClass("");
                                            setSelectedSection("");
                                            setSelectedSubject("");
                                            setSelectedTextbook("");
                                            setSelectedChapters(new Set());
                                            setSelectedLessons(new Set());
                                            setConfig(defaultConfig);
                                        }}
                                    >
                                        Generate Another
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation Buttons */}
            {!generated && (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: 20,
                    }}
                >
                    <button
                        className="btn-secondary"
                        onClick={goBack}
                        disabled={currentStepIndex === 0}
                        style={{
                            opacity: currentStepIndex === 0 ? 0.4 : 1,
                            cursor: currentStepIndex === 0 ? "not-allowed" : "pointer",
                        }}
                    >
                        ← Back
                    </button>
                    {/* Next button removed for smoother one-click flow */}
                </div>
            )}
        </div>
    );
}
