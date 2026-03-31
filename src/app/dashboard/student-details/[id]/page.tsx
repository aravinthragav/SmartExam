"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Link from "next/link";
import Image from "next/image";

export default function StudentDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<any>(null);
    const [analytics, setAnalytics] = useState<any>(null);
    
    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const [studentData, analyticsData] = await Promise.all([
                    api.get(`/students/${params.id}`),
                    api.get(`/analytics/student/${params.id}`)
                ]);
                setStudent(studentData);
                setAnalytics(analyticsData);
            } catch (err) {
                console.error("Failed to load student details");
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [params.id]);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="spinner"></div> Loading Identity Profile...
                </div>
            </div>
        );
    }

    if (!student) {
        return (
            <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>
                <h2>Student not found</h2>
                <button onClick={() => router.back()} className="btn-premium btn-premium-secondary" style={{ marginTop: 16 }}>Go Back</button>
            </div>
        );
    }

    return (
        <div className="animate-slide-up" style={{ maxWidth: 1000, margin: "0 auto", paddingBottom: 40 }}>
            {/* Header & Breadcrumbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: 'none', cursor: 'pointer' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </button>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
                        Student <span className="gradient-text">Profile</span>
                    </h1>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 5fr)', gap: 24, alignItems: 'start' }}>
                {/* Profile Card */}
                <div className="card-premium" style={{ position: 'sticky', top: 24, textAlign: 'center' }}>
                    <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--accent-secondary)', margin: '0 auto 20px', border: '2px solid var(--accent-primary)', overflow: 'hidden', position: 'relative' }}>
                        {student.profile_pic ? (
                            <Image src={student.profile_pic} alt={student.full_name} layout="fill" objectFit="cover" />
                        ) : (
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        )}
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>{student.full_name}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Roll No: {student.roll_number}</p>
                    
                    <div style={{ marginTop: 24, textAlign: 'left', background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 12 }}>
                        <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{student.email || "N/A"}</div>
                        </div>
                        <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Guardian</div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{student.parent_name || "N/A"}</div>
                        </div>
                        <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact</div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{student.whatsapp_number || "N/A"}</div>
                        </div>
                        <div style={{ marginBottom: 0 }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</div>
                            <div style={{ display: 'inline-block', background: student.is_active ? 'rgba(16,185,129,0.1)' : 'rgba(239, 68, 68, 0.1)', color: student.is_active ? 'var(--success)' : 'var(--error)', padding: '2px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 700, marginTop: 4 }}>
                                {student.is_active ? "Enrolled" : "Suspended"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div>
                    {/* Key Stats Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                        <div className="card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ background: 'rgba(99,102,241,0.1)', padding: 10, borderRadius: 12, color: 'var(--accent-primary)' }}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Evaluated Exams</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{analytics?.total_exams_taken || 0}</div>
                                </div>
                            </div>
                        </div>
                        <div className="card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ background: 'rgba(16,185,129,0.1)', padding: 10, borderRadius: 12, color: 'var(--success)' }}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Average Score</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{analytics?.average_score || 0}%</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submissions List */}
                    <div className="card-premium" style={{ padding: 0 }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)' }}>
                            <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Uploaded Answer Sheets & Grades</h3>
                        </div>
                        
                        {(analytics?.submissions?.length || 0) > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {analytics.submissions.map((sub: any, i: number) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: i < analytics.submissions.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{sub.subject || "Exam ID: " + sub.exam_id}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                                {new Date(sub.date).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: sub.score >= (sub.max_score / 2) ? 'var(--success)' : 'var(--error)' }}>
                                                {sub.score !== null ? `${sub.score} / ${sub.max_score}` : "Grading..."}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 2 }}>
                                                {sub.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 12, opacity: 0.5 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                                <div>No exam papers have been uploaded/graded for this student yet.</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
