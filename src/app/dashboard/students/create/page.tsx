"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getClasses, getSections, getAcademicYears } from "@/lib/studentStore";
import { api } from "@/lib/api";
import Link from "next/link";

export default function CreateStudentPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    
    // Core data
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [academicYears, setAcademicYears] = useState<any[]>([]);

    // Form fields
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        roll_number: "",
        parent_name: "",
        date_of_birth: "",
        whatsapp_number: "",
        address: "",
        profile_pic: "",
        academic_year_id: "",
        class_id: "",
        section_id: ""
    });

    useEffect(() => {
        const loadRefs = async () => {
            try {
                // Assuming getAcademicYears returns string[], but backend needs UUID. 
                // We'll fetch actual UUID lists or adapt.
                const classData = await getClasses();
                setClasses(classData);
                
                // Fetch actual academic years correctly
                const academicRes = await api.get<any[]>("/academic-years");
                setAcademicYears(academicRes);
                
                if (academicRes.length > 0) {
                    setFormData(prev => ({ ...prev, academic_year_id: academicRes[0].id }));
                }
            } catch (err) {
                console.error("Failed to load reference data");
            }
        };
        loadRefs();
    }, []);

    useEffect(() => {
        if (formData.class_id) {
            getSections(formData.class_id).then(setSections);
        } else {
            setSections([]);
        }
    }, [formData.class_id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await api.post("/students", formData);
            router.push("/dashboard/students");
        } catch (err: any) {
            setError(err.message || "Failed to create student profile.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-slide-up" style={{ maxWidth: 800, margin: "0 auto", paddingBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                <Link href="/dashboard/students" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', textDecoration: 'none' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </Link>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
                        Enroll <span className="gradient-text">Student</span>
                    </h1>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 4 }}>
                        Create a new student profile and allocate their academic hierarchy.
                    </p>
                </div>
            </div>

            {error && (
                <div className="animate-slide-up" style={{ padding: "12px 16px", marginBottom: 24, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "var(--error)", fontSize: '13px', borderRadius: "var(--radius-sm)", display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="card-premium">
                {/* Academic Placement */}
                <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>1. Academic Hierarchy</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16, marginBottom: 32 }}>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Academic Year</label>
                        <select
                            required
                            value={formData.academic_year_id}
                            onChange={(e) => setFormData({...formData, academic_year_id: e.target.value})}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }}
                        >
                            <option value="">Select Year...</option>
                            {academicYears.map(y => <option key={y.id} value={y.id}>{y.name || y.display_name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Standard / Class</label>
                        <select
                            required
                            value={formData.class_id}
                            onChange={(e) => setFormData({...formData, class_id: e.target.value})}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }}
                        >
                            <option value="">Select Class...</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Section / Batch</label>
                        <select
                            required
                            value={formData.section_id}
                            disabled={!formData.class_id}
                            onChange={(e) => setFormData({...formData, section_id: e.target.value})}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }}
                        >
                            <option value="">Select Section...</option>
                            {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Roll Number</label>
                        <input
                            required
                            type="text"
                            placeholder="e.g. 104A"
                            value={formData.roll_number}
                            onChange={(e) => setFormData({...formData, roll_number: e.target.value})}
                            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }}
                        />
                    </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '0 0 32px 0' }}/>

                {/* Personal Information */}
                <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>2. Personal Identity</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16, marginBottom: 16 }}>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Full Name</label>
                        <input required type="text" placeholder="John Doe" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Student Email (Login ID)</label>
                        <input required type="email" placeholder="john.doe@school.edu" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16, marginBottom: 32 }}>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Date of Birth</label>
                        <input type="date" value={formData.date_of_birth} onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Profile Avatar URL</label>
                        <input type="url" placeholder="https://example.com/avatar.jpg" value={formData.profile_pic} onChange={(e) => setFormData({...formData, profile_pic: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '0 0 32px 0' }}/>

                {/* Additional Info */}
                <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>3. Guardian & Contact</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16, marginBottom: 16 }}>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Parent / Guardian Name</label>
                        <input type="text" placeholder="Jane Doe" value={formData.parent_name} onChange={(e) => setFormData({...formData, parent_name: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Contact Number (WhatsApp)</label>
                        <input type="tel" placeholder="+1234567890" value={formData.whatsapp_number} onChange={(e) => setFormData({...formData, whatsapp_number: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none" }} />
                    </div>
                </div>
                <div style={{ marginBottom: 32 }}>
                    <label style={{ display: "block", fontSize: '0.75rem', fontWeight: 700, color: "var(--text-muted)", marginBottom: 8 }}>Home Address</label>
                    <textarea placeholder="123 Education Lane..." rows={3} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)", fontSize: '13px', outline: "none", resize: 'vertical' }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <button type="button" onClick={() => router.back()} className="btn-premium btn-premium-secondary" style={{ padding: '12px 24px' }}>Cancel</button>
                    <button type="submit" className="btn-premium btn-premium-primary" style={{ padding: '12px 32px' }} disabled={loading}>
                        {loading ? 'Registering...' : 'Enroll Student'}
                    </button>
                </div>
            </form>
        </div>
    );
}
