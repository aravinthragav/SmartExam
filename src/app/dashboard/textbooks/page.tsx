"use client";

import { useState, useEffect } from "react";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { api } from "@/lib/api";
import { getClasses, getSubjects } from "@/lib/studentStore";

interface Textbook {
    id: string;
    title: string;
    subject_id: string | null;
    class_id: string | null;
    subject_name: string | null;
    class_name: string | null;
    file_url: string;
    page_count: number;
    status: string;
    created_at: string;
}

const Icons = {
    Exam: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 3h12a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    History: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 2v2m0 12v2M2 10h2m12 0h2M4.22 4.22l1.42 1.42m8.72 8.72l1.42 1.42M4.22 15.78l1.42-1.42m8.72-8.72l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    Search: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
    )
};

export default function TextbooksPage() {
    const [textbooks, setTextbooks] = useState<Textbook[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [subjects, setSubjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);
    const [newTextbook, setNewTextbook] = useState({ title: "", subjectId: "", classId: "" });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchInitialData();
        fetchTextbooks();

        // Set up polling for status updates
        const interval = setInterval(() => {
            fetchTextbooks();
        }, 8000);

        return () => clearInterval(interval);
    }, []);

    const fetchInitialData = async () => {
        try {
            const cls = await getClasses();
            setClasses(cls);
            const sub = await getSubjects();
            setSubjects(sub);
        } catch (err) {
            console.error("Failed to fetch metadata", err);
        }
    };

    const fetchTextbooks = async () => {
        try {
            const data = await api.get<Textbook[]>("/textbooks");
            if (Array.isArray(data)) {
                setTextbooks(data);
            }
        } catch (err) {
            console.error("Failed to fetch textbooks", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedFile) {
            alert("Please select a file.");
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", newTextbook.title);
        formData.append("subject_id", newTextbook.subjectId);
        formData.append("class_id", newTextbook.classId);

        try {
            await api.post("/textbooks/upload", formData);
            alert("Textbook uploaded successfully!");
            setShowUpload(false);
            setSelectedFile(null);
            setNewTextbook({ title: "", subjectId: "", classId: "" });
            fetchTextbooks();
        } catch (err: any) {
            console.error("Upload error", err);
            alert(`Upload failed: ${err.message || "Unknown error"}`);
        } finally {
            setUploading(false);
        }
    };
    const handleDelete = async (id: string, title: string) => {
        if (confirm(`Are you sure you want to delete "${title}"?`)) {
            try {
                await api.delete(`/textbooks/${id}`);
                fetchTextbooks();
            } catch (err: any) {
                console.error("Delete error", err);
                alert(`Failed to delete textbook: ${err.message || "Unknown error"}`);
            }
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-white">Textbook <span className="gradient-text">Management</span></h1>
                    <p className="text-slate-400 mt-1">Upload and manage educational resources for automated extraction.</p>
                </div>
                <button
                    onClick={() => setShowUpload(true)}
                    className="btn-premium btn-premium-primary h-12 px-6"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    Upload Textbook
                </button>
            </div>

            {showUpload && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-6">
                    <div className="card-premium p-8 max-w-md w-full shadow-2xl animate-scale-in">
                        <h2 className="text-2xl font-black text-white mb-6">Upload New Textbook</h2>
                        <form onSubmit={handleUpload} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Book Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={newTextbook.title}
                                    onChange={(e) => setNewTextbook({ ...newTextbook, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500/50 transition-all"
                                    placeholder="e.g. Mathematics Grade 10"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Grade</label>
                                    <select 
                                        value={newTextbook.classId}
                                        onChange={(e) => setNewTextbook({ ...newTextbook, classId: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
                                    >
                                        <option value="" className="bg-slate-900">Select Grade</option>
                                        {classes.map(c => <option key={c.id} value={c.id} className="bg-slate-900">{c.display_name || c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Subject</label>
                                    <select 
                                        value={newTextbook.subjectId}
                                        onChange={(e) => setNewTextbook({ ...newTextbook, subjectId: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
                                    >
                                        <option value="" className="bg-slate-900">Select Subject</option>
                                        {subjects.map(s => <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">PDF File *</label>
                                <div className="relative border-2 border-dashed border-white/10 rounded-2xl p-8 text-center hover:border-indigo-500/50 hover:bg-white/5 transition-all cursor-pointer group">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        required
                                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><polyline points="9 15 12 12 15 15" />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-bold text-slate-300">
                                        {selectedFile ? selectedFile.name : "Click to upload PDF"}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">Format: PDF | Max size: 50MB</p>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowUpload(false)}
                                    className="btn-premium btn-premium-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading || !newTextbook.title || !selectedFile}
                                    className="btn-premium btn-premium-primary flex-1"
                                >
                                    {uploading ? "Processing..." : "Confirm Upload"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <StatCard label="Total Textbooks" value={(textbooks?.length || 0).toString()} icon={<Icons.Exam />} change="+2 this month" />
                <StatCard label="Chapters Extracted" value={textbooks.reduce((acc, b) => acc + (b.status === 'completed' ? b.page_count / 10 : 0), 0).toFixed(0)} icon={<Icons.History />} change="AI Automated" />
                <StatCard label="System Status" value="Active" icon={<Icons.Search />} change="Ready for generation" />
            </div>

            <div className="card-premium overflow-hidden shadow-sm">
                <div className="p-6 border-b border-white/5 bg-white/3 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white">Resource Directory</h3>
                    <div className="flex gap-2">
                        <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2 text-sm font-medium text-slate-300">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" /> Digital Library
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Book Identity</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Academics</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Resources</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Processing Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Onboarded</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic font-medium">Synchronizing resources...</td>
                                </tr>
                            ) : textbooks.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic font-medium">No textbooks indexed. Start by uploading a curriculum PDF.</td>
                                </tr>
                            ) : (
                                textbooks.map((book) => (
                                    <tr key={book.id} className="hover:bg-white/2 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">
                                                    PDF
                                                </div>
                                                <div className="font-bold text-white">{book.title}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-slate-200 font-semibold">{book.subject_name || "General"}</span>
                                                <span className="text-xs text-slate-500">{book.class_name || "N/A"}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-400 font-medium">
                                            {book.page_count > 0 ? `${book.page_count} Pages` : "Parsing content..."}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={book.status as any} />
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 font-medium">
                                            {new Date(book.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => handleDelete(book.id, book.title)}
                                                className="text-slate-500 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-white/5"
                                                title="Delete Textbook"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
