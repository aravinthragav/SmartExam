interface StatusBadgeProps {
    status: "processing" | "evaluated" | "reviewed" | "error" | "draft" | "active" | "completed" | "pending";
    size?: "sm" | "md";
    label?: string;
}

const statusConfig: Record<
    StatusBadgeProps["status"],
    { label: string; bg: string; color: string; dot: string }
> = {
    processing: {
        label: "Processing",
        bg: "#eff6ff",
        color: "#1e40af",
        dot: "#3b82f6",
    },
    evaluated: {
        label: "Evaluated",
        bg: "#f5f3ff",
        color: "#5b21b6",
        dot: "#8b5cf6",
    },
    reviewed: {
        label: "Reviewed",
        bg: "#f0fdf4",
        color: "#166534",
        dot: "#22c55e",
    },
    error: {
        label: "Error",
        bg: "#fef2f2",
        color: "#991b1b",
        dot: "#ef4444",
    },
    draft: {
        label: "Draft",
        bg: "#f8fafc",
        color: "#475569",
        dot: "#94a3b8",
    },
    active: {
        label: "Active",
        bg: "#f0fdf4",
        color: "#166534",
        dot: "#22c55e",
    },
    completed: {
        label: "Completed",
        bg: "#eef2ff",
        color: "#3730a3",
        dot: "#6366f1",
    },
    pending: {
        label: "Pending",
        bg: "#fffbeb",
        color: "#92400e",
        dot: "#f59e0b",
    },
};

export default function StatusBadge({ status, size = "md", label }: StatusBadgeProps) {
    const config = statusConfig[status];

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: size === "sm" ? "3px 8px" : "4px 12px",
                borderRadius: 999,
                background: config.bg,
                fontSize: size === "sm" ? 11 : 12,
                fontWeight: 500,
                color: config.color,
                whiteSpace: "nowrap",
            }}
        >
            <span
                style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: config.dot,
                    flexShrink: 0,
                }}
            />
            {label || config.label}
        </span>
    );
}
