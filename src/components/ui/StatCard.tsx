"use client";

interface StatCardProps {
    label: string;
    value: string | number;
    change?: string;
    changeType?: "positive" | "negative" | "neutral";
    icon: React.ReactNode;
    color?: string;
}

/**
 * KPI stat card with animated value, trend indicator, and subtle glow.
 */
export default function StatCard({
    label,
    value,
    change,
    changeType = "neutral",
    icon,
    color = "var(--accent-primary)",
}: StatCardProps) {
    const changeColor =
        changeType === "positive"
            ? "var(--success)"
            : changeType === "negative"
                ? "var(--error)"
                : "var(--text-muted)";

    return (
        <div
            className="card"
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                }}
            >
                <div
                    style={{
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                        fontWeight: 500,
                        letterSpacing: "0.01em",
                    }}
                >
                    {label}
                </div>
                <div
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: "10px",
                        background: `${color}10`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: color,
                        border: `1px solid ${color}15`,
                    }}
                >
                    {icon}
                </div>
            </div>

            <div>
                <div
                    style={{
                        fontSize: "2rem",
                        fontWeight: 700,
                        lineHeight: 1,
                        marginBottom: 8,
                        letterSpacing: "-0.02em",
                    }}
                >
                    {value}
                </div>
                {change && (
                    <div
                        style={{
                            fontSize: "0.75rem",
                            color: changeColor,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            fontWeight: 600,
                        }}
                    >
                        <span style={{ fontSize: "1rem" }}>
                            {changeType === "positive"
                                ? "▲"
                                : changeType === "negative"
                                    ? "▼"
                                    : "—"}
                        </span>
                        {change}
                    </div>
                )}
            </div>
        </div>
    );
}
