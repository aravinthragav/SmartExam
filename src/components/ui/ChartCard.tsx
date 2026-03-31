interface ChartCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    action?: React.ReactNode;
}

/**
 * Container card for chart visualizations.
 * Provides consistent layout with title, optional subtitle, and action buttons.
 */
export default function ChartCard({
    title,
    subtitle,
    children,
    action,
}: ChartCardProps) {
    return (
        <div
            className="card"
            style={{
                padding: 0,
                display: "flex",
                flexDirection: "column",
            }}
        >
            <div
                style={{
                    padding: "24px 24px 12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                }}
            >
                <div>
                    <h3
                        style={{
                            fontSize: "1rem",
                            fontWeight: 600,
                            color: "var(--text-primary)",
                            margin: 0,
                        }}
                    >
                        {title}
                    </h3>
                    {subtitle && (
                        <p
                            style={{
                                fontSize: "0.8rem",
                                color: "var(--text-muted)",
                                margin: "4px 0 0",
                            }}
                        >
                            {subtitle}
                        </p>
                    )}
                </div>
                {action && <div>{action}</div>}
            </div>
            <div style={{ padding: "8px 24px 24px", flex: 1 }}>{children}</div>
        </div>
    );
}
