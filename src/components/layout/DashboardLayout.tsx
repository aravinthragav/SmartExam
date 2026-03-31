"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

/**
 * DashboardLayout wraps all dashboard pages.
 * Sidebar is fixed on the left, header sticks to the top.
 * Main content occupies the remaining viewport.
 */
export default function DashboardLayout({ children }: DashboardLayoutProps) {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar />

            {/* Main area: offset by sidebar width */}
            <div
                style={{
                    flex: 1,
                    marginLeft: "var(--sidebar-width)",
                    display: "flex",
                    flexDirection: "column",
                    minHeight: "100vh",
                    transition: "margin-left var(--transition-base)",
                }}
            >
                <Header />

                <main
                    style={{
                        flex: 1,
                        padding: 24,
                        overflowY: "auto",
                    }}
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
