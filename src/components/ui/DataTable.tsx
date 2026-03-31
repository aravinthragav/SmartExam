"use client";

import { useState } from "react";

export interface Column<T> {
    key: string;
    label: string;
    width?: string;
    render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    keyField: string;
    pageSize?: number;
    onRowClick?: (row: T) => void;
}

/**
 * Reusable data table with sorting, pagination, hover effects.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DataTable<T extends Record<string, any>>({
    columns,
    data,
    keyField,
    pageSize = 10,
    onRowClick,
}: DataTableProps<T>) {
    const [page, setPage] = useState(0);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    let sortedData = [...data];
    if (sortKey) {
        sortedData.sort((a, b) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];
            if (typeof aVal === "number" && typeof bVal === "number") {
                return sortDir === "asc" ? aVal - bVal : bVal - aVal;
            }
            const aStr = String(aVal ?? "");
            const bStr = String(bVal ?? "");
            return sortDir === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
        });
    }

    const totalPages = Math.ceil(sortedData.length / pageSize);
    const pagedData = sortedData.slice(page * pageSize, (page + 1) * pageSize);

    return (
        <div>
            <div
                style={{
                    overflowX: "auto",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)",
                }}
            >
                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 13,
                    }}
                >
                    <thead>
                        <tr
                            style={{
                                background: "var(--bg-card)",
                                borderBottom: "1px solid var(--border-subtle)",
                            }}
                        >
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    style={{
                                        padding: "12px 16px",
                                        textAlign: "left",
                                        fontWeight: 600,
                                        color: "var(--text-secondary)",
                                        cursor: "pointer",
                                        userSelect: "none",
                                        whiteSpace: "nowrap",
                                        width: col.width,
                                        transition: "color var(--transition-fast)",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "var(--text-primary)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "var(--text-secondary)";
                                    }}
                                >
                                    {col.label}
                                    {sortKey === col.key && (
                                        <span style={{ marginLeft: 4, fontSize: 10 }}>
                                            {sortDir === "asc" ? "▲" : "▼"}
                                        </span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {pagedData.map((row) => (
                            <tr
                                key={String(row[keyField])}
                                onClick={() => onRowClick?.(row)}
                                style={{
                                    borderBottom: "1px solid var(--border-subtle)",
                                    background: "transparent",
                                    cursor: onRowClick ? "pointer" : "default",
                                    transition: "background var(--transition-fast)",
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = "var(--bg-card)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = "transparent";
                                }}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        style={{
                                            padding: "12px 16px",
                                            color: "var(--text-primary)",
                                        }}
                                    >
                                        {col.render ? col.render(row) : String(row[col.key] ?? "")}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {pagedData.length === 0 && (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    style={{
                                        padding: 40,
                                        textAlign: "center",
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    No data available
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 12,
                        fontSize: 13,
                        color: "var(--text-muted)",
                    }}
                >
                    <span>
                        Showing {page * pageSize + 1}–
                        {Math.min((page + 1) * pageSize, data.length)} of {data.length}
                    </span>
                    <div style={{ display: "flex", gap: 6 }}>
                        <button
                            onClick={() => setPage(Math.max(0, page - 1))}
                            disabled={page === 0}
                            style={{
                                padding: "6px 12px",
                                borderRadius: 6,
                                border: "1px solid var(--border-subtle)",
                                background: "var(--bg-card)",
                                color: page === 0 ? "var(--text-muted)" : "var(--text-primary)",
                                cursor: page === 0 ? "not-allowed" : "pointer",
                                fontSize: 12,
                                fontFamily: "inherit",
                            }}
                        >
                            ← Prev
                        </button>
                        <button
                            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                            disabled={page >= totalPages - 1}
                            style={{
                                padding: "6px 12px",
                                borderRadius: 6,
                                border: "1px solid var(--border-subtle)",
                                background: "var(--bg-card)",
                                color:
                                    page >= totalPages - 1
                                        ? "var(--text-muted)"
                                        : "var(--text-primary)",
                                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                                fontSize: 12,
                                fontFamily: "inherit",
                            }}
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
