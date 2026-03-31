"use client";

import { useState, useEffect } from "react";
import StatusBadge from "@/components/ui/StatusBadge";
import { api } from "@/lib/api";

interface Topic {
    lesson: string;
    topics: string[];
}

interface IndexedChapter {
    chapter: string;
    lessons: Topic[];
}

interface ClassOption { id: string; name: string; }
interface SubjectOption { id: string; name: string; }
interface TextbookOption { id: string; title: string; status: string; extraction_log?: any; }
interface ChapterOption { id: string; title: string; lessons: LessonOption[]; }
interface LessonOption { id: string; title: string; content_text: string | null; }

export default function QuestionPapersPage() {
    const [step, setStep] = useState(1);
    const [rawText, setRawText] = useState("");
    const [indexedContent, setIndexedContent] = useState<IndexedChapter[]>([]);
    const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
    const [examDetails, setExamDetails] = useState({
        schoolName: "",
        subject: "",
        grade: "",
        totalMarks: 50,
        duration: 90,
        difficulty: "Medium"
    });
    const [generatedPaper, setGeneratedPaper] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // ── Textbook Selection State ──
    const [classList, setClassList] = useState<ClassOption[]>([]);
    const [subjectList, setSubjectList] = useState<SubjectOption[]>([]);
    const [textbookList, setTextbookList] = useState<TextbookOption[]>([]);
    const [chapterList, setChapterList] = useState<ChapterOption[]>([]);
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");
    const [selectedTextbook, setSelectedTextbook] = useState("");
    const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set());
    const [selectedLessons, setSelectedLessons] = useState<Set<string>>(new Set());
    const [fetchLoading, setFetchLoading] = useState(false);

    // ── Fetch Classes on Mount ──
    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const data = await api.get<any[]>("/classes");
                setClassList(data.map(c => ({ id: c.id, name: c.name })));
            } catch (err) { console.error("Failed to fetch classes:", err); }
        };
        fetchClasses();
    }, []);

    // ── Fetch Subjects when Class changes ──
    useEffect(() => {
        if (!selectedClass) { setSubjectList([]); setSelectedSubject(""); return; }
        const fetchSubjects = async () => {
            setFetchLoading(true);
            try {
                const subjs = await api.get<any[]>(`/subjects?class_id=${selectedClass}`);
                setSubjectList(subjs.map(s => ({ id: s.id, name: s.name })));
            } catch (err) { console.error("Failed to fetch subjects:", err); }
            finally { setFetchLoading(false); }
        };
        setSelectedSubject(""); setTextbookList([]); setSelectedTextbook("");
        setChapterList([]); setSelectedChapters(new Set()); setSelectedLessons(new Set());
        fetchSubjects();
    }, [selectedClass]);

    // ── Fetch Textbooks when Subject changes ──
    useEffect(() => {
        if (!selectedSubject) { setTextbookList([]); setSelectedTextbook(""); return; }
        const fetchTextbooks = async () => {
            setFetchLoading(true);
            try {
                const data = await api.get<any[]>(`/textbooks?subject_id=${selectedSubject}&class_id=${selectedClass}`);
                setTextbookList(data.map(t => ({ id: t.id, title: t.title, status: t.status, extraction_log: t.extraction_log })));
            } catch (err) { console.error("Failed to fetch textbooks:", err); }
            finally { setFetchLoading(false); }
        };
        setSelectedTextbook(""); setChapterList([]);
        setSelectedChapters(new Set()); setSelectedLessons(new Set());
        fetchTextbooks();
    }, [selectedSubject, selectedClass]);

    // ── Fetch Chapters & Lessons when Textbook changes ──
    useEffect(() => {
        if (!selectedTextbook) { setChapterList([]); return; }
        const fetchChapters = async () => {
            setFetchLoading(true);
            try {
                const data = await api.get<any[]>(`/textbooks/${selectedTextbook}/chapters`);
                const fullChapters = await Promise.all(data.map(async (ch: any) => {
                    const lessons = await api.get<any[]>(`/textbooks/${selectedTextbook}/chapters/${ch.id}/lessons`);
                    return { ...ch, lessons };
                }));
                setChapterList(fullChapters);
            } catch (err) { console.error("Failed to fetch chapters:", err); }
            finally { setFetchLoading(false); }
        };
        setSelectedChapters(new Set()); setSelectedLessons(new Set());
        fetchChapters();
    }, [selectedTextbook]);

    // ── Build material text from selected lessons ──
    const buildMaterialText = () => {
        let text = "";
        const topicNames: string[] = [];
        chapterList.forEach(ch => {
            ch.lessons.forEach(l => {
                if (selectedLessons.has(l.id)) {
                    topicNames.push(l.title);
                    if (l.content_text) {
                        text += `\n\n### ${l.title}\n${l.content_text}`;
                    }
                }
            });
        });
        return { text: text.trim(), topicNames };
    };

    const toggleChapter = (chapterId: string, lessons: LessonOption[]) => {
        setSelectedChapters(prev => {
            const next = new Set(prev);
            if (next.has(chapterId)) {
                next.delete(chapterId);
                setSelectedLessons(sl => {
                    const nsl = new Set(sl);
                    lessons.forEach(l => nsl.delete(l.id));
                    return nsl;
                });
            } else {
                next.add(chapterId);
                setSelectedLessons(sl => {
                    const nsl = new Set(sl);
                    lessons.forEach(l => nsl.add(l.id));
                    return nsl;
                });
            }
            return next;
        });
    };

    const toggleLesson = (lessonId: string) => {
        setSelectedLessons(prev => {
            const next = new Set(prev);
            if (next.has(lessonId)) next.delete(lessonId);
            else next.add(lessonId);
            return next;
        });
    };

    const handleProceedFromTextbook = async () => {
        const { text, topicNames } = buildMaterialText();
        if (!text) {
            alert("No content found in selected lessons. Please select lessons with content.");
            return;
        }
        setRawText(text);
        // Auto-populate exam details from selection
        const className = classList.find(c => c.id === selectedClass)?.name || "";
        const subjectName = subjectList.find(s => s.id === selectedSubject)?.name || "";
        setExamDetails(prev => ({
            ...prev,
            grade: className,
            subject: subjectName,
        }));

        const currentTextbook = textbookList.find(t => t.id === selectedTextbook);
        if (currentTextbook?.extraction_log?.indexed_content) {
            const allIndexed = currentTextbook.extraction_log.indexed_content;
            const filteredContent: IndexedChapter[] = [];
            
            allIndexed.forEach((ch: any) => {
                const validLessons = (ch.lessons || []).filter((l: any) => topicNames.includes(l.lesson));
                if (validLessons.length > 0) {
                    filteredContent.push({ chapter: ch.chapter, lessons: validLessons });
                }
            });

            if (filteredContent.length > 0) {
                setIndexedContent(filteredContent);
                setStep(2);
                return;
            }
        }

        // Index the material via AI if not fully cached
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8000/api/v1/generate-paper/index-material", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text })
            });
            if (!res.ok) throw new Error("Backend indexing failed");
            const data = await res.json();
            if (data && data.length > 0) {
                setIndexedContent(data);
                setStep(2);
            } else {
                alert("AI could not extract topics. Please check your API key configuration.");
            }
        } catch (err) {
            console.error(err);
            alert("Connection error: Ensure the backend is running on port 8000.");
        } finally { setLoading(false); }
    };

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8000/api/v1/generate-paper", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    subject: examDetails.subject,
                    class_name: examDetails.grade,
                    selected_topics: selectedTopics,
                    total_marks: examDetails.totalMarks,
                    duration_min: examDetails.duration,
                    difficulty: examDetails.difficulty,
                    school_name: examDetails.schoolName,
                    material_text: rawText
                })
            });
            const data = await res.json();
            if (data.error) {
                alert(`Error generating paper: ${data.error}`);
                setLoading(false);
                return;
            }
            setGeneratedPaper(data);
            setStep(4);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleDownloadPDF = async () => {
        try {
            const res = await fetch("http://localhost:8000/api/v1/generate-paper/download", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(generatedPaper)
            });
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = "QuestionPaper.pdf";
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err) { console.error(err); }
    };

    const toggleTopic = (topic: string) => {
        setSelectedTopics(prev =>
            prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
        );
    };

    // ── Dropdown style helper ──
    const selectStyle = "w-full p-4 rounded-2xl border-2 border-slate-100 bg-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-700 appearance-none cursor-pointer";

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Smart Exam Generator</h1>
                <p className="text-slate-500 mt-2 text-lg">Select a textbook, choose topics, and generate your exam.</p>
            </div>

            {/* Stepper */}
            <div className="flex items-center gap-6 mb-12 overflow-x-auto pb-4 px-2">
                {[
                    { n: 1, label: "Textbook" },
                    { n: 2, label: "Blueprint" },
                    { n: 3, label: "Parameters" },
                    { n: 4, label: "Review" },
                    { n: 5, label: "Export" },
                ].map((s) => (
                    <div key={s.n} className="flex items-center gap-4 shrink-0">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${step >= s.n ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20 rotate-3" : "bg-slate-100 text-slate-400"}`}>
                            {s.n}
                        </div>
                        <span className={`text-sm font-black uppercase tracking-widest ${step >= s.n ? "text-slate-900" : "text-slate-400"}`}>{s.label}</span>
                        {s.n < 5 && <div className="w-12 h-0.5 bg-slate-100" />}
                    </div>
                ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 min-h-[500px]">
                {step === 1 && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900">Step 1: Select Textbook & Chapters</h3>
                            <p className="text-slate-500">Choose from the textbooks uploaded by your administrator to extract study material.</p>
                        </div>

                        {/* Cascading Dropdowns */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Class Dropdown */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Class</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className={selectStyle}
                                >
                                    <option value="">Select a class...</option>
                                    {classList.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Subject Dropdown */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Subject</label>
                                <select
                                    value={selectedSubject}
                                    onChange={(e) => setSelectedSubject(e.target.value)}
                                    disabled={!selectedClass}
                                    className={`${selectStyle} ${!selectedClass ? "opacity-50 cursor-not-allowed" : ""}`}
                                >
                                    <option value="">{selectedClass ? "Select a subject..." : "Select class first"}</option>
                                    {subjectList.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Textbook Dropdown */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Textbook</label>
                                <select
                                    value={selectedTextbook}
                                    onChange={(e) => setSelectedTextbook(e.target.value)}
                                    disabled={!selectedSubject}
                                    className={`${selectStyle} ${!selectedSubject ? "opacity-50 cursor-not-allowed" : ""}`}
                                >
                                    <option value="">{selectedSubject ? (textbookList.length === 0 && !fetchLoading ? "No textbooks available" : "Select a textbook...") : "Select subject first"}</option>
                                    {textbookList.map(t => (
                                        <option key={t.id} value={t.id}>{t.title} ({t.status})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Loading indicator */}
                        {fetchLoading && (
                            <div className="flex items-center gap-3 text-blue-600 font-bold text-sm">
                                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="50" strokeDashoffset="15" />
                                </svg>
                                Loading...
                            </div>
                        )}

                        {/* Chapter & Lesson Selection */}
                        {selectedTextbook && chapterList.length > 0 && (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-lg font-black text-slate-900">Select Chapters & Lessons</h4>
                                    <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-black text-sm">
                                        {selectedLessons.size} lesson{selectedLessons.size !== 1 ? "s" : ""} selected
                                    </span>
                                </div>

                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {chapterList.map(chapter => {
                                        const isChapterSelected = selectedChapters.has(chapter.id);
                                        const selectedLessonCount = chapter.lessons.filter(l => selectedLessons.has(l.id)).length;
                                        return (
                                            <div key={chapter.id} className="rounded-3xl border border-slate-100 overflow-hidden">
                                                {/* Chapter Header */}
                                                <div
                                                    onClick={() => toggleChapter(chapter.id, chapter.lessons)}
                                                    className={`flex items-center gap-4 p-5 cursor-pointer transition-all ${isChapterSelected ? "bg-blue-50 border-blue-200" : "bg-slate-50/30 hover:bg-slate-50"}`}
                                                >
                                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isChapterSelected ? "bg-blue-600 border-blue-600" : "border-slate-300"}`}>
                                                        {isChapterSelected && (
                                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <span className="font-bold text-slate-900 flex-1">{chapter.title}</span>
                                                    <span className="text-xs font-bold text-slate-400">
                                                        {selectedLessonCount}/{chapter.lessons.length} lessons
                                                    </span>
                                                </div>

                                                {/* Lessons */}
                                                {isChapterSelected && (
                                                    <div className="border-t border-slate-100 bg-white">
                                                        {chapter.lessons.map(lesson => {
                                                            const isLessonSelected = selectedLessons.has(lesson.id);
                                                            return (
                                                                <div
                                                                    key={lesson.id}
                                                                    onClick={() => toggleLesson(lesson.id)}
                                                                    className={`flex items-center gap-3 px-5 py-3 pl-14 cursor-pointer transition-all hover:bg-slate-50 ${isLessonSelected ? "bg-blue-50/30" : ""}`}
                                                                >
                                                                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${isLessonSelected ? "bg-blue-600 border-blue-600" : "border-slate-300"}`}>
                                                                        {isLessonSelected && (
                                                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                            </svg>
                                                                        )}
                                                                    </div>
                                                                    <span className={`font-medium text-sm ${isLessonSelected ? "text-slate-900" : "text-slate-500"}`}>
                                                                        {lesson.title}
                                                                    </span>
                                                                    {lesson.content_text && (
                                                                        <span className="ml-auto text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full uppercase tracking-wider">
                                                                            Has Content
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* No textbooks message */}
                        {selectedSubject && !fetchLoading && textbookList.length === 0 && (
                            <div className="text-center py-12 px-6 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/30">
                                <svg className="w-12 h-12 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <p className="font-bold text-slate-500">No textbooks found for this subject.</p>
                                <p className="text-sm text-slate-400 mt-1">Ask your administrator to upload textbooks for this class and subject.</p>
                            </div>
                        )}

                        <div className="flex justify-end pt-4">
                            <button
                                onClick={handleProceedFromTextbook}
                                disabled={loading || selectedLessons.size === 0}
                                className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50"
                            >
                                {loading ? "Analyzing Material..." : `Analyze ${selectedLessons.size} Lesson${selectedLessons.size !== 1 ? "s" : ""}`}
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-8 animate-in slide-in-from-right-10 duration-500">
                        <div className="flex justify-between items-end">
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-slate-900">Step 2: Topic Blueprint</h3>
                                <p className="text-slate-500">Select the specific topics you want to include in this exam.</p>
                            </div>
                            <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-black text-sm">{selectedTopics.length} Topics Selected</span>
                        </div>

                        <div className="grid grid-cols-1 gap-6 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                            {indexedContent.map((chapter, cIdx) => (
                                <div key={cIdx} className="space-y-4">
                                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{chapter.chapter}</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {chapter.lessons.map((lesson, lIdx) => (
                                            <div key={lIdx} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/30">
                                                <div className="font-bold text-slate-900 mb-4">{lesson.lesson}</div>
                                                <div className="flex flex-wrap gap-2">
                                                    {lesson.topics.map((topic, tIdx) => (
                                                        <button
                                                            key={tIdx}
                                                            onClick={() => toggleTopic(topic)}
                                                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${selectedTopics.includes(topic)
                                                                ? "bg-blue-600 border-blue-600 text-white shadow-lg"
                                                                : "bg-white border-slate-200 text-slate-600 hover:border-blue-400"
                                                                }`}
                                                        >
                                                            {topic}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-between pt-8 border-t border-slate-100">
                            <button onClick={() => setStep(1)} className="font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest text-sm">Back to Material</button>
                            <button
                                onClick={() => setStep(3)}
                                disabled={selectedTopics.length === 0}
                                className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all shadow-xl disabled:opacity-50"
                            >
                                Configure Parameters
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-10 animate-in slide-in-from-right-10 duration-500">
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900">Step 3: Exam Parameters</h3>
                            <p className="text-slate-500">Set the identity and constraints for your question paper.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">School Name</label>
                                    <input
                                        type="text"
                                        value={examDetails.schoolName}
                                        onChange={(e) => setExamDetails({ ...examDetails, schoolName: e.target.value })}
                                        placeholder="e.g. Green High School"
                                        className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-blue-500 font-bold"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Subject</label>
                                        <input
                                            type="text"
                                            value={examDetails.subject}
                                            onChange={(e) => setExamDetails({ ...examDetails, subject: e.target.value })}
                                            placeholder="Mathematics"
                                            className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-blue-500 font-bold"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Grade</label>
                                        <input
                                            type="text"
                                            value={examDetails.grade}
                                            onChange={(e) => setExamDetails({ ...examDetails, grade: e.target.value })}
                                            placeholder="Grade 10"
                                            className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-blue-500 font-bold"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6 bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Difficulty</label>
                                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${examDetails.difficulty === "Easy" ? "bg-green-100 text-green-700" :
                                        examDetails.difficulty === "Medium" ? "bg-blue-100 text-blue-700" :
                                            "bg-red-100 text-red-700"
                                        }`}>
                                        {examDetails.difficulty}
                                    </span>
                                </div>
                                <input
                                    type="range" min="1" max="3" step="1"
                                    value={examDetails.difficulty === "Easy" ? 1 : examDetails.difficulty === "Medium" ? 2 : 3}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        setExamDetails({ ...examDetails, difficulty: val === 1 ? "Easy" : val === 2 ? "Medium" : "Hard" });
                                    }}
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <div className="grid grid-cols-2 gap-6 pt-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Marks</label>
                                        <input type="number" value={examDetails.totalMarks} onChange={(e) => setExamDetails({ ...examDetails, totalMarks: parseInt(e.target.value) })} className="w-full p-4 rounded-2xl border border-slate-200 font-black text-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Duration (min)</label>
                                        <input type="number" value={examDetails.duration} onChange={(e) => setExamDetails({ ...examDetails, duration: parseInt(e.target.value) })} className="w-full p-4 rounded-2xl border border-slate-200 font-black text-xl" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between pt-8 border-t border-slate-100">
                            <button onClick={() => setStep(2)} className="font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest text-sm">Back to Blueprint</button>
                            <button
                                onClick={handleGenerate}
                                disabled={loading || !examDetails.schoolName || !examDetails.subject}
                                className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-blue-700 shadow-2xl shadow-blue-600/20 transition-all disabled:opacity-50"
                            >
                                {loading ? "Generating Exam..." : "Generate Final Paper"}
                            </button>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-500">
                        <div className="flex justify-between items-center pb-8 border-b border-slate-100">
                            <div>
                                <h3 className="text-3xl font-black text-slate-900">{generatedPaper?.exam_identity?.school}</h3>
                                <p className="text-slate-500 font-bold">{generatedPaper?.exam_identity?.subject} • {generatedPaper?.exam_identity?.grade}</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => setStep(3)} className="px-6 py-3 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all">Adjust Params</button>
                                <button onClick={() => setStep(5)} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 transition-all shadow-xl">Confirm & Export</button>
                            </div>
                        </div>

                        <div className="space-y-12 max-h-[600px] overflow-y-auto pr-6 custom-scrollbar">
                            {generatedPaper?.sections?.map((section: any, sIdx: number) => (
                                <div key={sIdx} className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-0.5 flex-1 bg-slate-100" />
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">{section.name}</h4>
                                        <div className="h-0.5 flex-1 bg-slate-100" />
                                    </div>
                                    <div className="space-y-6">
                                        {section.questions.map((q: any, qIdx: number) => (
                                            <div key={qIdx} className="p-8 rounded-[2rem] border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all group">
                                                <div className="flex justify-between items-start mb-4">
                                                    <span className="text-xs font-black bg-slate-900 text-white px-3 py-1 rounded-lg">Q{qIdx + 1}</span>
                                                    <span className="text-xs font-black text-slate-400 group-hover:text-blue-600 transition-colors uppercase tracking-widest">{q.marks} Marks</span>
                                                </div>
                                                <p className="text-xl font-bold text-slate-900 mb-6 leading-relaxed">{q.text}</p>
                                                {q.options && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {q.options.map((opt: string, oIdx: number) => (
                                                            <div key={oIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-600 text-sm">
                                                                <span className="mr-3 text-blue-600">{String.fromCharCode(65 + oIdx)})</span> {opt}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div className="flex flex-col items-center justify-center py-20 space-y-10 animate-in zoom-in-95 duration-500">
                        <div className="w-32 h-32 bg-green-100 text-green-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-green-500/20 rotate-12">
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <div className="text-center space-y-4">
                            <h3 className="text-4xl font-black text-slate-900">Exam Ready!</h3>
                            <p className="text-slate-500 text-lg font-medium max-w-md mx-auto">Your professionally formatted PDF and Answer Key are ready for discharge.</p>
                        </div>
                        <div className="flex flex-col w-full max-w-sm gap-4">
                            <button
                                onClick={handleDownloadPDF}
                                className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-xl hover:bg-blue-700 shadow-[0_20px_50px_rgba(37,99,235,0.3)] transition-all flex items-center justify-center gap-3"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                Download Exam PDF
                            </button>
                            <button
                                onClick={() => setStep(1)}
                                className="w-full bg-slate-50 text-slate-400 py-4 rounded-2xl font-black hover:text-slate-900 transition-all uppercase tracking-widest text-sm"
                            >
                                Generate Another
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
