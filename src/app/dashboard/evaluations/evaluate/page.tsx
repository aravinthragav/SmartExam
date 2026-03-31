"use client";

import { useState } from "react";

interface RubricItem {
    check: string;
    result: "Yes" | "No";
}

interface EvaluationResult {
    score: number;
    binary_rubric: RubricItem[];
    feedback: string;
    handwriting_status: string;
    conceptual_highlights: { text: string; concept: string }[];
}

export default function EvaluateSubmissionPage() {
    const [file, setFile] = useState<File | null>(null);
    const [leniency, setLeniency] = useState("Standard");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<EvaluationResult | null>(null);

    const handleUpload = async () => {
        setLoading(true);
        // In a real app, we'd upload the file first to get a URL/Path
        // Here we simulate the evaluation based on the prompt instructions
        try {
            const res = await fetch("http://localhost:8000/api/v1/evaluations/evaluate-mock", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: "Explain the function of the Mitochondria.",
                    model_answer: "The Mitochondria is the powerhouse of the cell. It produces energy through cellular respiration by breaking down nutrients.",
                    student_answer: "Mitochundria is the powerhouse of the cell. It makes energy for the cell.",
                    max_marks: 10,
                    leniency: leniency
                })
            });
            const data = await res.json();
            setResult(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-10">
            <div className="flex justify-between items-end">
                <div className="space-y-2">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Multi-modal Evaluator</h1>
                    <p className="text-slate-500 text-lg">AI-powered grading with Binary Rubric & Handwriting Tolerance.</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-2">
                    {["Strict", "Standard", "Generous"].map((l) => (
                        <button
                            key={l}
                            onClick={() => setLeniency(l)}
                            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${leniency === l ? "bg-white text-slate-900 shadow-xl" : "text-slate-400 hover:text-slate-600"
                                }`}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Image / Upload Section */}
                <div className="space-y-6">
                    <div className="aspect-[3/4] bg-slate-50 border-4 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center p-12 text-center group hover:border-blue-200 transition-all cursor-pointer">
                        <div className="w-20 h-20 bg-white shadow-2xl rounded-3xl flex items-center justify-center text-slate-400 mb-6 group-hover:scale-110 transition-transform">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 002-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900">Upload Student Work</h3>
                        <p className="text-slate-400 font-bold mt-2">PDF, JPEG, or High-res Scans</p>
                        <button onClick={handleUpload} className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-blue-600 transition-all shadow-2xl shadow-slate-900/10">
                            {loading ? "AI is Thinking..." : "Start Evaluation"}
                        </button>
                    </div>

                    {result && (
                        <div className="p-8 bg-blue-50/50 rounded-[2.5rem] border border-blue-100">
                            <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4">Handwriting Tolerance</h4>
                            <div className="flex items-center gap-4">
                                <div className={`px-4 py-2 rounded-xl font-black text-sm ${result.handwriting_status === "Clear" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                    {result.handwriting_status}
                                </div>
                                <p className="text-sm font-bold text-blue-800/60 leading-relaxed">System ignored minor phonetic spelling errors as per {leniency} rules.</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Rubric / Results Section */}
                <div className="space-y-8">
                    {result ? (
                        <div className="animate-in slide-in-from-right-10 duration-500 space-y-8">
                            <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                                <div>
                                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Final Score</div>
                                    <div className="text-6xl font-black text-slate-900">{result.score}<span className="text-2xl text-slate-300">/10</span></div>
                                </div>
                                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl ${result.score >= 8 ? "bg-green-100 text-green-600" :
                                        result.score >= 5 ? "bg-blue-100 text-blue-600" :
                                            "bg-red-100 text-red-600"
                                    }`}>
                                    {Math.round((result.score / 10) * 100)}%
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Binary Rubric Checklist</h4>
                                {result.binary_rubric.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-3xl group hover:border-blue-400 transition-all">
                                        <span className="font-bold text-slate-700">{item.check}</span>
                                        <div className={`px-4 py-1 rounded-full font-black text-xs uppercase ${item.result === "Yes" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
                                            {item.result}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Student-Friendly Feedback</h4>
                                <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl shadow-slate-900/20 relative overflow-hidden">
                                    <p className="text-lg font-bold leading-relaxed relative z-10">{result.feedback}</p>
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Conceptual Mapping</h4>
                                <div className="flex flex-wrap gap-3">
                                    {result.conceptual_highlights.map((h, idx) => (
                                        <div key={idx} className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2">
                                            <span className="w-2 h-2 bg-blue-500 rounded-full" />
                                            <span className="text-slate-900">"{h.text}"</span>
                                            <span className="text-slate-400 font-black text-[10px] uppercase tracking-wider">{h.concept}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center p-20 text-center space-y-6 opacity-30">
                            <div className="w-32 h-32 bg-slate-100 rounded-[2.5rem]" />
                            <div className="space-y-2">
                                <div className="h-4 w-48 bg-slate-100 rounded-full mx-auto" />
                                <div className="h-4 w-32 bg-slate-100 rounded-full mx-auto" />
                            </div>
                            <p className="font-black text-slate-300 uppercase tracking-widest text-sm pt-10">Select a paper to initiate AI grading</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
