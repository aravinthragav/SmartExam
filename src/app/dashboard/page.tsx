"use client";

import StatCard from "@/components/ui/StatCard";
import ChartCard from "@/components/ui/ChartCard";
import StatusBadge from "@/components/ui/StatusBadge";

/* ── Inline SVG Icons for Stat Cards ── */
const ExamIcon = () => (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M4 3h14a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 8h8M7 11h8M7 14h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const PapersIcon = () => (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M6 3h8l4 4v12a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
);

const ScoreIcon = () => (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M11 7v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const ConfidenceIcon = () => (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 2l2 5.5H18l-4 3.5 1.5 5.5L11 13l-4.5 3.5L8 11l-4-3.5h5L11 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
);

/* ── Simple Bar Chart (SVG-based) ── */
function MiniBarChart() {
    const data = [65, 78, 45, 89, 72, 91, 68, 84, 76, 93, 55, 87];
    const max = Math.max(...data);
    const barWidth = 100 / data.length;

    return (
        <div style={{ width: "100%", height: 160 }}>
            <svg viewBox="0 0 100 50" style={{ width: "100%", height: "100%" }} preserveAspectRatio="none">
                {data.map((val, i) => {
                    const height = (val / max) * 40;
                    return (
                        <g key={i}>
                            <rect
                                x={i * barWidth + barWidth * 0.15}
                                y={45 - height}
                                width={barWidth * 0.7}
                                height={height}
                                rx={1}
                                fill="url(#barGradient)"
                                opacity={0.8 + (val / max) * 0.2}
                            >
                                <animate
                                    attributeName="height"
                                    from="0"
                                    to={height}
                                    dur="0.8s"
                                    fill="freeze"
                                    begin={`${i * 0.05}s`}
                                />
                                <animate
                                    attributeName="y"
                                    from="45"
                                    to={45 - height}
                                    dur="0.8s"
                                    fill="freeze"
                                    begin={`${i * 0.05}s`}
                                />
                            </rect>
                        </g>
                    );
                })}
                <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    );
}

/* ── Simple Line Chart (SVG-based) ── */
function MiniLineChart() {
    const data = [42, 58, 65, 52, 78, 72, 85, 89, 76, 92];
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;
    const points = data
        .map((val, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = 45 - ((val - min) / range) * 38;
            return `${x},${y}`;
        })
        .join(" ");

    const areaPoints = `0,45 ${points} 100,45`;

    return (
        <div style={{ width: "100%", height: 160 }}>
            <svg viewBox="0 0 100 50" style={{ width: "100%", height: "100%" }} preserveAspectRatio="none">
                <defs>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <polygon points={areaPoints} fill="url(#areaGradient)" />
                <polyline
                    points={points}
                    fill="none"
                    stroke="url(#lineGradient)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {data.map((val, i) => {
                    const x = (i / (data.length - 1)) * 100;
                    const y = 45 - ((val - min) / range) * 38;
                    return (
                        <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="1.2"
                            fill="#a78bfa"
                            opacity={i === data.length - 1 ? 1 : 0.5}
                        />
                    );
                })}
            </svg>
        </div>
    );
}

/* ── Donut Chart (SVG-based) ── */
function MiniDonutChart() {
    const segments = [
        { label: "90-100%", value: 18, color: "#22c55e" },
        { label: "70-89%", value: 35, color: "#6366f1" },
        { label: "50-69%", value: 28, color: "#f59e0b" },
        { label: "Below 50%", value: 19, color: "#ef4444" },
    ];
    const total = segments.reduce((s, d) => s + d.value, 0);
    const radius = 18;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
        <div style={{ display: "flex", alignItems: "center", gap: 24, height: 160, justifyContent: "center" }}>
            <svg width="120" height="120" viewBox="0 0 48 48">
                {segments.map((seg, i) => {
                    const dashLength = (seg.value / total) * circumference;
                    const dashOffset = -(cumulative / total) * circumference;
                    cumulative += seg.value;
                    return (
                        <circle
                            key={i}
                            cx="24"
                            cy="24"
                            r={radius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="5"
                            strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                            strokeDashoffset={dashOffset}
                            strokeLinecap="round"
                            transform="rotate(-90 24 24)"
                            opacity={0.85}
                        />
                    );
                })}
                <text x="24" y="22" textAnchor="middle" fontSize="7" fontWeight="700" fill="var(--text-primary)">
                    {total}
                </text>
                <text x="24" y="29" textAnchor="middle" fontSize="3.5" fill="var(--text-muted)">
                    Students
                </text>
            </svg>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {segments.map((seg) => (
                    <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: seg.color, flexShrink: 0 }} />
                        <span style={{ color: "var(--text-secondary)" }}>{seg.label}</span>
                        <span style={{ color: "var(--text-muted)", marginLeft: "auto" }}>{seg.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── Dashboard Overview Page ── */
export default function DashboardPage() {
    return (
        <div style={{ paddingBottom: 40 }}>
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, margin: 0 }}>
                        Dashboard Overview
                    </h1>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 4 }}>
                        Welcome back! Here's an overview of your exam grading activity.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}>
                        Last 30 Days
                    </button>
                    <button className="btn btn-primary">New Exam</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 24 }}>
                <StatCard
                    label="Total Exams"
                    value="24"
                    change="+3 new this week"
                    changeType="positive"
                    icon={<ExamIcon />}
                />
                <StatCard
                    label="Papers Graded"
                    value="1,248"
                    change="+128 today"
                    changeType="positive"
                    icon={<PapersIcon />}
                />
                <StatCard
                    label="Average Score"
                    value="72.4%"
                    change="+2.1% vs last month"
                    changeType="positive"
                    icon={<ScoreIcon />}
                />
                <StatCard
                    label="AI Confidence"
                    value="94.2%"
                    change="Stable"
                    changeType="neutral"
                    icon={<ConfidenceIcon />}
                />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <ChartCard title="Grading Trend" subtitle="Average scores over the last 10 exams">
                        <MiniLineChart />
                    </ChartCard>
                    <ChartCard title="Monthly Evaluations" subtitle="Number of papers graded per month">
                        <MiniBarChart />
                    </ChartCard>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <ChartCard title="Score Distribution" subtitle="Student performance breakdown">
                        <MiniDonutChart />
                    </ChartCard>
                </div>
            </div>
        </div>
    );
}

/* ── Custom Icons for Stat Cards ── */
const StudentsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
);
const TeachersIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>
);
const AttendanceIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
);
const FeesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
);
