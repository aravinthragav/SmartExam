"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/* ── Icon Components ── */
const Icons = {
    Dashboard: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="2" y="11" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11" y="11" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    ),
    Exam: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 3h12a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    MarkingScheme: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 10l2.5 2.5L14 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    ),
    Upload: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 14V4m0 0l3 3m-3-3L7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 14v2a1 1 0 001 1h12a1 1 0 001-1v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    AIGrading: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 2l1.5 4.5H16l-3.5 3 1.5 4.5L10 11l-4 3 1.5-4.5-3.5-3h4.5L10 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
    ),
    Review: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    Analytics: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 17V10h3v7H3zM8.5 17V6h3v11h-3zM14 17V3h3v14h-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
    ),
    Reports: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 3h8l4 4v10a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 3v4h4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    Settings: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 2v2m0 12v2M2 10h2m12 0h2M4.22 4.22l1.42 1.42m8.72 8.72l1.42 1.42M4.22 15.78l1.42-1.42m8.72-8.72l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    AuditLog: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 6h6M7 9h6M7 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    Textbook: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 4a1 1 0 011-1h4a2 2 0 012 2v12a1 1 0 01-1-1H4a1 1 0 01-1-1V4z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M17 4a1 1 0 00-1-1h-4a2 2 0 00-2 2v12a1 1 0 001-1h4a1 1 0 001-1V4z" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    ),
    QuestionPaper: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="10" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 12v1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M7 15h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
    StudentEval: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M4 16c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M13 12l1.5 1.5 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    ),
    Collapse: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4l-5 6 5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    ),
    Expand: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 4l5 6-5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    ),
    Students: () => (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 16v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2m14-4a4 4 0 11-8 0 4 4 0 018 0zM3 8a4 4 0 118 0 4 4 0 01-8 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ),
};

/* ── Navigation Structure ── */
interface NavItem {
    label: string;
    href: string;
    icon: keyof typeof Icons;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

const adminNavigation: NavGroup[] = [
    {
        title: "Main",
        items: [
            { label: "Dashboard", href: "/dashboard", icon: "Dashboard" },
        ],
    },
    {
        title: "Exams",
        items: [
            { label: "Exam Management", href: "/dashboard/exams", icon: "Exam" },
        ],
    },
    {
        title: "Students",
        items: [
            { label: "Student Evaluation", href: "/dashboard/student-evaluation", icon: "StudentEval" },
            { label: "Student Management", href: "/dashboard/students", icon: "Students" },
        ],
    },
    {
        title: "Insights",
        items: [
            { label: "Analytics", href: "/dashboard/analytics", icon: "Analytics" },
        ],
    },
    {
        title: "Admin",
        items: [
            { label: "Textbooks", href: "/dashboard/textbooks", icon: "Textbook" },
            { label: "School Management", href: "/dashboard/school-management" as any, icon: "Settings" },
            { label: "Audit Logs", href: "/dashboard/audit-logs", icon: "AuditLog" },
        ],
    },
    {
        title: "System",
        items: [
            { label: "Settings", href: "/dashboard/settings", icon: "Settings" },
        ],
    },
];

const facultyNavigation: NavGroup[] = [
    {
        title: "Main",
        items: [
            { label: "Dashboard", href: "/dashboard", icon: "Dashboard" },
        ],
    },
    {
        title: "Exams",
        items: [
            { label: "Exam Management", href: "/dashboard/exams", icon: "Exam" },
            { label: "Question Papers", href: "/dashboard/question-papers", icon: "QuestionPaper" },
        ],
    },
    {
        title: "Grading",
        items: [
            { label: "Upload Papers", href: "/dashboard/grading", icon: "Upload" },
        ],
    },
    {
        title: "Students",
        items: [
            { label: "Student Evaluation", href: "/dashboard/student-evaluation", icon: "StudentEval" },
            { label: "Student Management", href: "/dashboard/students", icon: "Students" },
        ],
    },
    {
        title: "System",
        items: [
            { label: "Settings", href: "/dashboard/settings", icon: "Settings" },
        ],
    },
];

/* ── Sidebar Component ── */
export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const [userRole, setUserRole] = useState<string>("admin");
    const pathname = usePathname();

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        if (role) setUserRole(role);
    }, []);

    const navigation = userRole === "admin" ? adminNavigation : facultyNavigation;

    return (
        <aside
            style={{
                width: collapsed ? "70px" : "var(--sidebar-width)",
                minHeight: "100vh",
                background: "var(--bg-sidebar)",
                borderRight: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                transition: "width 0.3s ease",
                position: "fixed",
                top: 0,
                left: 0,
                zIndex: 50,
            }}
        >
            {/* Logo Area */}
            <div
                style={{
                    height: "var(--header-height)",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 20px",
                    borderBottom: "1px solid var(--border-subtle)",
                    gap: 12,
                }}
            >
                <div
                    style={{
                        width: 32,
                        height: 32,
                        borderRadius: "6px",
                        background: "var(--accent-primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 18,
                        fontWeight: "bold",
                        color: "white",
                        flexShrink: 0,
                    }}
                >
                    E
                </div>
                {!collapsed && (
                    <div style={{ fontSize: 18, fontWeight: "bold", color: "var(--text-primary)" }}>
                        ExamAI
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
                {navigation.map((group) => (
                    <div key={group.title} style={{ marginBottom: 24 }}>
                        {!collapsed && (
                            <div style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                color: "var(--text-muted)",
                                padding: "0 20px",
                                marginBottom: 12,
                            }}>
                                {group.title}
                            </div>
                        )}
                        {group.items.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = Icons[item.icon];
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                        padding: "10px 20px",
                                        color: isActive ? "var(--accent-primary)" : "var(--text-secondary)",
                                        background: isActive ? "rgba(59, 130, 246, 0.1)" : "transparent",
                                        textDecoration: "none",
                                        fontSize: 14,
                                        transition: "all 0.2s ease",
                                    }}
                                >
                                    <Icon />
                                    {!collapsed && <span>{item.label}</span>}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* Collapse Toggle */}
            <div style={{ padding: 16, borderTop: "1px solid var(--border-subtle)" }}>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    style={{
                        width: "100%",
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: collapsed ? "center" : "flex-start",
                        gap: 12,
                    }}
                >
                    {collapsed ? <Icons.Expand /> : <Icons.Collapse />}
                    {!collapsed && <span>Collapse</span>}
                </button>
            </div>
        </aside>
    );
}
