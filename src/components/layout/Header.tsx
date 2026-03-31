import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Header() {
    const router = useRouter();
    const [searchFocused, setSearchFocused] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [userRole, setUserRole] = useState<string | null>("admin");
    const [userName, setUserName] = useState<string | null>("Admin User");

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        const name = localStorage.getItem("userName");
        if (role) setUserRole(role);
        if (name) setUserName(name);
    }, []);

    const adminDropdownItems = [
        { label: "Profile", href: "/dashboard/profile" },
        { label: "Settings", href: "/dashboard/settings" },
        { label: "User Access", href: "/dashboard/user-access" },
        { label: "API Keys", href: "/dashboard/api-keys" },
        { label: "Subscription", href: "/dashboard/subscription" },
        { label: "Sign Out", href: "/" },
    ];

    return (
        <header
            style={{
                height: "var(--header-height)",
                background: "var(--bg-primary)",
                borderBottom: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 24px",
                position: "sticky",
                top: 0,
                zIndex: 40,
            }}
        >
            {/* Search Bar */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    padding: "6px 12px",
                    width: 300,
                }}
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    style={{ color: "var(--text-muted)" }}
                >
                    <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                    type="text"
                    placeholder="Search..."
                    style={{
                        background: "none",
                        border: "none",
                        outline: "none",
                        color: "var(--text-primary)",
                        fontSize: 13,
                        width: "100%",
                    }}
                />
            </div>

            {/* Right Section */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                {/* Notification Bell */}
                <div style={{ position: "relative" }}>
                    <button
                        onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--text-secondary)",
                            cursor: "pointer",
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                        }}
                    >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path
                                d="M10 2a5 5 0 00-5 5v3l-1.5 2.5a.5.5 0 00.43.75h12.14a.5.5 0 00.43-.75L15 10V7a5 5 0 00-5-5z"
                                stroke="currentColor"
                                strokeWidth="1.5"
                            />
                            <path d="M8 14a2 2 0 104 0" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                        <div
                            style={{
                                position: "absolute",
                                top: -2,
                                right: -2,
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                background: "var(--error)",
                                border: "2px solid var(--bg-primary)",
                            }}
                        />
                    </button>

                    {/* Notification Dropdown (Simplified) */}
                    {notifOpen && (
                        <div
                            style={{
                                position: "absolute",
                                top: 30,
                                right: 0,
                                width: 300,
                                background: "var(--bg-secondary)",
                                border: "1px solid var(--border-subtle)",
                                borderRadius: "var(--radius-sm)",
                                boxShadow: "var(--shadow-lg)",
                                zIndex: 60,
                            }}
                        >
                            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-subtle)", fontWeight: 600, fontSize: 13 }}>
                                Notifications
                            </div>
                            <div style={{ padding: "16px", fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
                                No new notifications
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile Section */}
                <div style={{ position: "relative" }}>
                    {userRole === "admin" ? (
                        <>
                            <button
                                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: "var(--text-primary)",
                                }}
                            >
                                <div
                                    style={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: "50%",
                                        background: "var(--accent-primary)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: 12,
                                        fontWeight: "bold",
                                        color: "white",
                                    }}
                                >
                                    AD
                                </div>
                                <div style={{ textAlign: "left" }}>
                                    <div style={{ fontSize: 13, fontWeight: 500 }}>{userName}</div>
                                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Administrator</div>
                                </div>
                            </button>

                            {/* Admin Dropdown (Simplified) */}
                            {profileOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: 40,
                                        right: 0,
                                        width: 180,
                                        background: "var(--bg-secondary)",
                                        border: "1px solid var(--border-subtle)",
                                        borderRadius: "var(--radius-sm)",
                                        boxShadow: "var(--shadow-lg)",
                                        zIndex: 60,
                                        padding: 4,
                                    }}
                                >
                                    {adminDropdownItems.map((item) => (
                                        <button
                                            key={item.label}
                                            onClick={() => {
                                                router.push(item.href);
                                                setProfileOpen(false);
                                            }}
                                            style={{
                                                width: "100%",
                                                padding: "8px 12px",
                                                border: "none",
                                                background: "transparent",
                                                color: item.label === "Sign Out" ? "var(--error)" : "var(--text-primary)",
                                                cursor: "pointer",
                                                fontSize: 13,
                                                textAlign: "left",
                                                borderRadius: 2,
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-card-hover)"}
                                            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <button
                            onClick={() => router.push("/")}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: "6px 12px",
                                borderRadius: "var(--radius-sm)",
                                border: "1px solid var(--error)",
                                background: "transparent",
                                color: "var(--error)",
                                cursor: "pointer",
                                fontSize: 13,
                                fontWeight: 500,
                            }}
                        >
                            Sign Out
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
