"use client";

import { useState, useRef, useCallback } from "react";

interface FileUploadZoneProps {
    accept?: string;
    multiple?: boolean;
    maxSizeMB?: number;
    onFilesSelected?: (files: File[]) => void;
    label?: string;
    sublabel?: string;
}

/**
 * Drag-and-drop file upload zone with visual feedback and file list.
 */
export default function FileUploadZone({
    accept = ".pdf,.jpg,.jpeg,.png",
    multiple = true,
    maxSizeMB = 25,
    onFilesSelected,
    label = "Drag & drop student papers here",
    sublabel,
}: FileUploadZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback(
        (newFiles: FileList | null) => {
            if (!newFiles) return;
            const validFiles = Array.from(newFiles).filter(
                (f) => f.size <= maxSizeMB * 1024 * 1024
            );
            setFiles((prev) => [...prev, ...validFiles]);
            onFilesSelected?.(validFiles);
        },
        [maxSizeMB, onFilesSelected]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
        },
        [handleFiles]
    );

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div>
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                style={{
                    border: `2px dashed ${isDragging ? "var(--accent-primary)" : "var(--border-primary)"}`,
                    borderRadius: "var(--radius-lg)",
                    padding: "48px 24px",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "all var(--transition-base)",
                    background: isDragging
                        ? "rgba(99, 102, 241, 0.08)"
                        : "var(--bg-card)",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                {/* Background pattern */}
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        opacity: 0.03,
                        backgroundImage: `radial-gradient(circle at 1px 1px, var(--accent-primary) 1px, transparent 0)`,
                        backgroundSize: "20px 20px",
                    }}
                />

                <div
                    style={{
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 12,
                    }}
                >
                    <div
                        className={isDragging ? "animate-float" : ""}
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: "var(--radius-md)",
                            background: "var(--accent-gradient-subtle)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--accent-primary)",
                            transition: "transform var(--transition-base)",
                        }}
                    >
                        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                            <path
                                d="M14 20V8m0 0l4 4m-4-4l-4 4"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M4 20v3a2 2 0 002 2h16a2 2 0 002-2v-3"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                    <div>
                        <div
                            style={{
                                fontSize: 15,
                                fontWeight: 600,
                                color: "var(--text-primary)",
                                marginBottom: 4,
                            }}
                        >
                            {label}
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                            {sublabel ||
                                `Supports PDF, JPG, PNG • Max ${maxSizeMB}MB per file`}
                        </div>
                    </div>

                    <button
                        className="btn-secondary"
                        style={{ padding: "8px 20px", fontSize: 13 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            inputRef.current?.click();
                        }}
                    >
                        Browse Files
                    </button>
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    onChange={(e) => handleFiles(e.target.files)}
                    style={{ display: "none" }}
                />
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div style={{ marginTop: 16 }}>
                    <div
                        style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: "var(--text-secondary)",
                            marginBottom: 8,
                        }}
                    >
                        {files.length} file{files.length !== 1 ? "s" : ""} selected
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {files.map((file, i) => (
                            <div
                                key={`${file.name}-${i}`}
                                className="animate-fade-in"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "10px 14px",
                                    borderRadius: "var(--radius-sm)",
                                    background: "var(--bg-card)",
                                    border: "1px solid var(--border-subtle)",
                                    fontSize: 13,
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        style={{ color: "var(--accent-primary)", flexShrink: 0 }}
                                    >
                                        <path
                                            d="M3 2h7l4 4v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z"
                                            stroke="currentColor"
                                            strokeWidth="1.2"
                                        />
                                        <path d="M10 2v4h4" stroke="currentColor" strokeWidth="1.2" />
                                    </svg>
                                    <span style={{ color: "var(--text-primary)" }}>{file.name}</span>
                                    <span style={{ color: "var(--text-muted)", fontSize: 11 }}>
                                        {formatSize(file.size)}
                                    </span>
                                </div>
                                <button
                                    onClick={() => removeFile(i)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        color: "var(--text-muted)",
                                        cursor: "pointer",
                                        padding: 4,
                                        fontSize: 16,
                                        lineHeight: 1,
                                        transition: "color var(--transition-fast)",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "var(--error)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "var(--text-muted)";
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
