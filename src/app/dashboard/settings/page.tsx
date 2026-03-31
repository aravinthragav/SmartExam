"use client";

import { useState } from "react";

/* ── Section Components ── */
function SettingSection({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className="card"
            style={{ padding: 24, marginBottom: 16 }}
        >
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{title}</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                {description}
            </p>
            {children}
        </div>
    );
}

function InputField({
    label,
    value,
    type = "text",
    placeholder,
}: {
    label: string;
    value: string;
    type?: string;
    placeholder?: string;
}) {
    return (
        <div style={{ marginBottom: 16 }}>
            <label
                style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text-secondary)",
                    marginBottom: 6,
                }}
            >
                {label}
            </label>
            <input
                type={type}
                defaultValue={value}
                placeholder={placeholder}
                style={{
                    width: "100%",
                    maxWidth: 400,
                    padding: "10px 14px",
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    color: "var(--text-primary)",
                    fontSize: 13,
                    fontFamily: "inherit",
                    outline: "none",
                    transition: "border-color var(--transition-fast)",
                }}
                onFocus={(e) => {
                    e.currentTarget.style.borderColor = "var(--accent-primary)";
                }}
                onBlur={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                }}
            />
        </div>
    );
}

/* ── Slider Component ── */
function Slider({
    label,
    value,
    min,
    max,
    step,
    unit,
    description,
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    unit?: string;
    description?: string;
    onChange: (value: number) => void;
}) {
    return (
        <div style={{ marginBottom: 20 }}>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                }}
            >
                <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>
                    {label}
                </label>
                <span
                    style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--accent-primary-hover)",
                        background: "rgba(99,102,241,0.1)",
                        padding: "2px 10px",
                        borderRadius: 6,
                    }}
                >
                    {value}{unit}
                </span>
            </div>
            {description && (
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                    {description}
                </p>
            )}
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                style={{
                    width: "100%",
                    maxWidth: 400,
                    height: 6,
                    borderRadius: 3,
                    appearance: "none",
                    background: `linear-gradient(to right, var(--accent-primary) 0%, var(--accent-primary) ${((value - min) / (max - min)) * 100}%, var(--bg-input) ${((value - min) / (max - min)) * 100}%, var(--bg-input) 100%)`,
                    outline: "none",
                    cursor: "pointer",
                }}
            />
        </div>
    );
}

/* ── Toggle Switch ── */
function Toggle({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                padding: "12px 0",
                borderBottom: "1px solid var(--border-subtle)",
            }}
        >
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                    {label}
                </div>
                {description && (
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                        {description}
                    </div>
                )}
            </div>
            <button
                onClick={() => onChange(!checked)}
                style={{
                    width: 44,
                    height: 24,
                    borderRadius: 12,
                    border: "none",
                    background: checked ? "var(--accent-primary)" : "var(--bg-input)",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background var(--transition-fast)",
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "white",
                        position: "absolute",
                        top: 3,
                        left: checked ? 23 : 3,
                        transition: "left var(--transition-fast)",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                    }}
                />
            </button>
        </div>
    );
}

/* ── Settings Page ── */
export default function SettingsPage() {
    const [strictness, setStrictness] = useState(70);
    const [ocrThreshold, setOcrThreshold] = useState(80);
    const [autoReview, setAutoReview] = useState(true);
    const [emailNotif, setEmailNotif] = useState(true);
    const [darkMode, setDarkMode] = useState(true);
    const [retryFailed, setRetryFailed] = useState(false);

    return (
        <div className="animate-fade-in" style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    Settings
                </h1>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    Configure your platform, AI parameters, and preferences
                </p>
            </div>

            {/* Profile */}
            <SettingSection
                title="Profile"
                description="Your personal account details"
            >
                <InputField label="Full Name" value="Admin User" />
                <InputField label="Email" value="admin@school.edu" type="email" />
                <InputField label="School" value="Springfield Academy" />
                <button className="btn-primary" style={{ marginTop: 4 }}>
                    Save Changes
                </button>
            </SettingSection>

            {/* AI Configuration */}
            <SettingSection
                title="AI Grading Configuration"
                description="Adjust how the AI evaluates student answers"
            >
                <Slider
                    label="Grading Strictness"
                    value={strictness}
                    min={0}
                    max={100}
                    step={5}
                    unit="%"
                    description="Higher values enforce stricter rubric adherence. Lower values allow more lenient grading."
                    onChange={setStrictness}
                />
                <Slider
                    label="OCR Confidence Threshold"
                    value={ocrThreshold}
                    min={50}
                    max={100}
                    step={5}
                    unit="%"
                    description="Papers with OCR confidence below this threshold will be flagged for manual review."
                    onChange={setOcrThreshold}
                />
                <Toggle
                    label="Auto-approve high-confidence results"
                    description="Automatically mark evaluations as reviewed if AI confidence > 95%"
                    checked={autoReview}
                    onChange={setAutoReview}
                />
                <Toggle
                    label="Retry failed grading jobs"
                    description="Automatically retry grading when AI service encounters an error"
                    checked={retryFailed}
                    onChange={setRetryFailed}
                />
            </SettingSection>

            {/* API Keys */}
            <SettingSection
                title="API Key Management"
                description="Configure your AI provider API keys for grading"
            >
                <InputField
                    label="OpenAI API Key"
                    value=""
                    type="password"
                    placeholder="sk-..."
                />
                <InputField
                    label="OCR Service API Key"
                    value=""
                    type="password"
                    placeholder="Enter your OCR provider key"
                />
                <div
                    style={{
                        padding: 12,
                        borderRadius: "var(--radius-sm)",
                        background: "var(--info-bg)",
                        fontSize: 12,
                        color: "var(--info)",
                        marginTop: 4,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M8 5v3M8 10v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    API keys are encrypted and stored securely. They are never exposed in logs or API responses.
                </div>
            </SettingSection>

            {/* Preferences */}
            <SettingSection
                title="Preferences"
                description="Customize your experience"
            >
                <Toggle
                    label="Dark Mode"
                    description="Use dark theme throughout the application"
                    checked={darkMode}
                    onChange={setDarkMode}
                />
                <Toggle
                    label="Email Notifications"
                    description="Receive email alerts for grading completion and flagged papers"
                    checked={emailNotif}
                    onChange={setEmailNotif}
                />
            </SettingSection>

            {/* Danger Zone */}
            <div
                className="card"
                style={{
                    padding: 24,
                    borderColor: "rgba(239, 68, 68, 0.2)",
                }}
            >
                <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--error)", marginBottom: 4 }}>
                    Danger Zone
                </h3>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                    Irreversible actions — proceed with caution
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        style={{
                            padding: "8px 16px",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid rgba(239,68,68,0.3)",
                            background: "transparent",
                            color: "var(--error)",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 500,
                            fontFamily: "inherit",
                            transition: "all var(--transition-fast)",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "var(--error-bg)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                        }}
                    >
                        Reset AI Configuration
                    </button>
                    <button
                        style={{
                            padding: "8px 16px",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid rgba(239,68,68,0.3)",
                            background: "transparent",
                            color: "var(--error)",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 500,
                            fontFamily: "inherit",
                            transition: "all var(--transition-fast)",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "var(--error-bg)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                        }}
                    >
                        Delete All Data
                    </button>
                </div>
            </div>
        </div>
    );
}
