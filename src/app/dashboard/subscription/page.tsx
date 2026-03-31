"use client";

import { useState } from "react";

const plans = [
    {
        name: "Starter",
        price: "$29",
        period: "/month",
        features: ["Up to 500 papers/month", "5 faculty accounts", "Basic analytics", "Email support"],
        current: false,
        color: "var(--text-muted)",
    },
    {
        name: "Professional",
        price: "$79",
        period: "/month",
        features: ["Up to 5,000 papers/month", "25 faculty accounts", "Advanced analytics", "Priority support", "Custom marking schemes"],
        current: true,
        color: "var(--accent-primary)",
    },
    {
        name: "Enterprise",
        price: "$199",
        period: "/month",
        features: ["Unlimited papers", "Unlimited faculty", "Full analytics suite", "24/7 support", "Custom integrations", "Dedicated account manager", "SLA guarantee"],
        current: false,
        color: "var(--success)",
    },
];

const invoices = [
    { id: "INV-2026-003", date: "Mar 1, 2026", amount: "$79.00", status: "Paid" },
    { id: "INV-2026-002", date: "Feb 1, 2026", amount: "$79.00", status: "Paid" },
    { id: "INV-2026-001", date: "Jan 1, 2026", amount: "$79.00", status: "Paid" },
    { id: "INV-2025-012", date: "Dec 1, 2025", amount: "$29.00", status: "Paid" },
];

export default function SubscriptionPage() {
    const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000 }}>
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Subscription</h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Manage your plan, billing, and payment details
                </p>
            </div>

            {/* Billing Toggle */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
                <div
                    style={{
                        display: "flex",
                        background: "var(--bg-input)",
                        borderRadius: "var(--radius-sm)",
                        padding: 4,
                    }}
                >
                    {(["monthly", "annual"] as const).map((cycle) => (
                        <button
                            key={cycle}
                            onClick={() => setBillingCycle(cycle)}
                            style={{
                                padding: "8px 20px",
                                borderRadius: 6,
                                border: "none",
                                background: billingCycle === cycle ? "var(--accent-primary)" : "transparent",
                                color: billingCycle === cycle ? "white" : "var(--text-muted)",
                                cursor: "pointer",
                                fontSize: 13,
                                fontWeight: 600,
                                fontFamily: "inherit",
                                transition: "all var(--transition-fast)",
                                textTransform: "capitalize",
                            }}
                        >
                            {cycle}
                            {cycle === "annual" && (
                                <span style={{ marginLeft: 6, fontSize: 11, color: billingCycle === "annual" ? "rgba(255,255,255,0.8)" : "var(--success)" }}>
                                    Save 20%
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Plan Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
                {plans.map((plan) => (
                    <div
                        key={plan.name}
                        className="card"
                        style={{
                            padding: 28,
                            border: plan.current ? "2px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
                            position: "relative",
                        }}
                    >
                        {plan.current && (
                            <div
                                style={{
                                    position: "absolute",
                                    top: -12,
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    background: "var(--accent-primary)",
                                    color: "white",
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: "4px 14px",
                                    borderRadius: 20,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                CURRENT PLAN
                            </div>
                        )}
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: plan.color, marginBottom: 8 }}>
                            {plan.name}
                        </h3>
                        <div style={{ marginBottom: 20 }}>
                            <span style={{ fontSize: 36, fontWeight: 800, color: "var(--text-primary)" }}>
                                {billingCycle === "annual" ? `$${Math.round(parseInt(plan.price.slice(1)) * 0.8)}` : plan.price}
                            </span>
                            <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{plan.period}</span>
                        </div>
                        <ul style={{ listStyle: "none", padding: 0, marginBottom: 24 }}>
                            {plan.features.map((f) => (
                                <li
                                    key={f}
                                    style={{
                                        fontSize: 13,
                                        color: "var(--text-secondary)",
                                        padding: "6px 0",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                    }}
                                >
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <path d="M3 7l3 3 5-5" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <button
                            className={plan.current ? "" : "btn-primary"}
                            style={{
                                width: "100%",
                                padding: "10px 0",
                                fontSize: 13,
                                fontWeight: 600,
                                borderRadius: "var(--radius-sm)",
                                border: plan.current ? "1px solid var(--border-subtle)" : "none",
                                background: plan.current ? "transparent" : undefined,
                                color: plan.current ? "var(--text-muted)" : undefined,
                                cursor: plan.current ? "default" : "pointer",
                                fontFamily: "inherit",
                            }}
                        >
                            {plan.current ? "Current Plan" : "Upgrade"}
                        </button>
                    </div>
                ))}
            </div>

            {/* Invoices */}
            <div className="card" style={{ overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)" }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600 }}>Billing History</h3>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-card-hover)" }}>
                            {["Invoice", "Date", "Amount", "Status", "Actions"].map((h) => (
                                <th key={h} style={{ padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textAlign: "left", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((inv, i) => (
                            <tr key={inv.id} style={{ borderBottom: i < invoices.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
                                <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{inv.id}</td>
                                <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{inv.date}</td>
                                <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{inv.amount}</td>
                                <td style={{ padding: "12px 16px" }}>
                                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, background: "rgba(16,185,129,0.15)", color: "var(--success)" }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td style={{ padding: "12px 16px" }}>
                                    <button style={{ padding: "4px 10px", fontSize: 12, border: "1px solid var(--border-subtle)", borderRadius: 6, background: "transparent", color: "var(--accent-primary)", cursor: "pointer", fontFamily: "inherit" }}>
                                        Download
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
