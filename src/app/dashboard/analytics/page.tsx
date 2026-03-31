"use client";

import ChartCard from "@/components/ui/ChartCard";

/* ── SVG Bar Chart: Average Score Per Exam ── */
function AvgScoreBarChart() {
    const data = [
        { label: "Physics", score: 72 },
        { label: "Chemistry", score: 68 },
        { label: "Math", score: 81 },
        { label: "Biology", score: 75 },
        { label: "English", score: 85 },
        { label: "History", score: 64 },
        { label: "CS", score: 88 },
    ];
    const max = 100;
    const barHeight = 28;
    const gap = 8;
    const svgHeight = data.length * (barHeight + gap) + 10;

    return (
        <svg viewBox={`0 0 300 ${svgHeight}`} style={{ width: "100%", height: svgHeight }}>
            {data.map((d, i) => {
                const y = i * (barHeight + gap) + 5;
                const width = (d.score / max) * 200;
                const color = d.score >= 80 ? "#22c55e" : d.score >= 60 ? "#6366f1" : "#ef4444";
                return (
                    <g key={d.label}>
                        <text x="0" y={y + 18} fontSize="11" fill="var(--text-secondary)">
                            {d.label}
                        </text>
                        <rect x="70" y={y} width={width} height={barHeight} rx="4" fill={color} opacity="0.8">
                            <animate attributeName="width" from="0" to={width} dur="0.8s" fill="freeze" begin={`${i * 0.08}s`} />
                        </rect>
                        <text x={70 + width + 8} y={y + 18} fontSize="12" fontWeight="600" fill="var(--text-primary)">
                            {d.score}%
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

/* ── SVG Line Chart: Class Performance Comparison ── */
function ClassComparisonChart() {
    const classes = [
        { name: "10A", data: [65, 70, 68, 75, 78, 72, 80, 82], color: "#6366f1" },
        { name: "10B", data: [60, 62, 65, 63, 70, 72, 68, 74], color: "#22c55e" },
        { name: "9A", data: [55, 58, 62, 60, 65, 67, 70, 68], color: "#f59e0b" },
    ];
    const allVals = classes.flatMap((c) => c.data);
    const min = Math.min(...allVals) - 5;
    const max = Math.max(...allVals) + 5;
    const range = max - min;

    return (
        <div>
            <svg viewBox="0 0 200 80" style={{ width: "100%", height: 180 }}>
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
                    <line key={i} x1="0" y1={10 + frac * 60} x2="200" y2={10 + frac * 60} stroke="var(--border-subtle)" strokeWidth="0.3" />
                ))}
                {classes.map((cls) => {
                    const points = cls.data
                        .map((val, i) => {
                            const x = (i / (cls.data.length - 1)) * 195 + 2.5;
                            const y = 70 - ((val - min) / range) * 60;
                            return `${x},${y}`;
                        })
                        .join(" ");
                    return (
                        <polyline key={cls.name} points={points} fill="none" stroke={cls.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    );
                })}
            </svg>
            <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 8 }}>
                {classes.map((cls) => (
                    <div key={cls.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
                        <div style={{ width: 12, height: 3, borderRadius: 2, background: cls.color }} />
                        Class {cls.name}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── SVG Difficulty Distribution: Question-wise ── */
function QuestionDifficultyChart() {
    const questions = [
        { q: "Q1", easy: 75, medium: 20, hard: 5 },
        { q: "Q2", easy: 45, medium: 35, hard: 20 },
        { q: "Q3", easy: 30, medium: 40, hard: 30 },
        { q: "Q4", easy: 60, medium: 25, hard: 15 },
        { q: "Q5", easy: 20, medium: 30, hard: 50 },
        { q: "Q6", easy: 55, medium: 30, hard: 15 },
        { q: "Q7", easy: 10, medium: 25, hard: 65 },
        { q: "Q8", easy: 70, medium: 20, hard: 10 },
    ];
    const barWidth = 100 / questions.length;

    return (
        <div>
            <svg viewBox="0 0 100 55" style={{ width: "100%", height: 180 }} preserveAspectRatio="none">
                {questions.map((q, i) => {
                    const x = i * barWidth + barWidth * 0.15;
                    const w = barWidth * 0.7;
                    const eH = (q.easy / 100) * 40;
                    const mH = (q.medium / 100) * 40;
                    const hH = (q.hard / 100) * 40;
                    return (
                        <g key={q.q}>
                            <rect x={x} y={45 - eH - mH - hH} width={w} height={hH} rx="0.5" fill="#ef4444" opacity="0.8" />
                            <rect x={x} y={45 - eH - mH} width={w} height={mH} rx="0" fill="#f59e0b" opacity="0.8" />
                            <rect x={x} y={45 - eH} width={w} height={eH} rx="0" fill="#22c55e" opacity="0.8" />
                            <text x={x + w / 2} y={52} textAnchor="middle" fontSize="3" fill="var(--text-muted)">{q.q}</text>
                        </g>
                    );
                })}
            </svg>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 8 }}>
                {[
                    { label: "Easy", color: "#22c55e" },
                    { label: "Medium", color: "#f59e0b" },
                    { label: "Hard", color: "#ef4444" },
                ].map((l) => (
                    <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
                        {l.label}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── AI Confidence Trend ── */
function ConfidenceTrendChart() {
    const data = [0.89, 0.91, 0.88, 0.93, 0.90, 0.94, 0.92, 0.95, 0.91, 0.94, 0.96, 0.93];
    const min = 0.85;
    const max = 1.0;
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
        <svg viewBox="0 0 100 50" style={{ width: "100%", height: 180 }} preserveAspectRatio="none">
            <defs>
                <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                </linearGradient>
            </defs>
            {/* Threshold line */}
            <line x1="0" y1={45 - ((0.9 - min) / range) * 38} x2="100" y2={45 - ((0.9 - min) / range) * 38} stroke="var(--warning)" strokeWidth="0.3" strokeDasharray="2 2" />
            <polygon points={areaPoints} fill="url(#confGrad)" />
            <polyline points={points} fill="none" stroke="#22c55e" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            {data.map((val, i) => {
                const x = (i / (data.length - 1)) * 100;
                const y = 45 - ((val - min) / range) * 38;
                return <circle key={i} cx={x} cy={y} r="1" fill="#22c55e" />;
            })}
        </svg>
    );
}

/* ── Key Metrics ── */
const metrics = [
    { label: "Total Papers Graded", value: "1,248", trend: "+12%", color: "var(--accent-primary)" },
    { label: "Average AI Confidence", value: "94.2%", trend: "+2.1%", color: "var(--success)" },
    { label: "Teacher Overrides", value: "3.8%", trend: "-0.5%", color: "var(--warning)" },
    { label: "Avg Grading Time", value: "4.2s", trend: "-15%", color: "var(--info)" },
];

/* ── Analytics Page ── */
export default function AnalyticsPage() {
    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    Analytics
                </h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Insights into exam performance, AI accuracy, and grading patterns
                </p>
            </div>

            {/* Key Metrics Row */}
            <div
                className="stagger-children"
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 12,
                    marginBottom: 24,
                }}
            >
                {metrics.map((m) => (
                    <div
                        key={m.label}
                        className="card"
                        style={{ padding: "18px 20px" }}
                    >
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                            {m.label}
                        </div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                            <span style={{ fontSize: 24, fontWeight: 700 }}>{m.value}</span>
                            <span style={{ fontSize: 12, color: m.color }}>{m.trend}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
                    gap: 16,
                    marginBottom: 16,
                }}
            >
                <ChartCard title="Average Score Per Exam" subtitle="Comparison across subjects">
                    <AvgScoreBarChart />
                </ChartCard>
                <ChartCard title="Class Performance Comparison" subtitle="Score trends over time">
                    <ClassComparisonChart />
                </ChartCard>
            </div>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
                    gap: 16,
                }}
            >
                <ChartCard title="Question-wise Difficulty" subtitle="Difficulty distribution per question">
                    <QuestionDifficultyChart />
                </ChartCard>
                <ChartCard
                    title="AI Confidence Trend"
                    subtitle="Model confidence over recent evaluations"
                >
                    <ConfidenceTrendChart />
                </ChartCard>
            </div>
        </div>
    );
}
