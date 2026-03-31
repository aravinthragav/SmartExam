"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { findFacultyByCredentials } from "@/lib/facultyStore";

interface LoginCardProps {
    role: "admin" | "faculty";
}

export default function LoginCard({ role }: LoginCardProps) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("http://localhost:8000/api/v1/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                const data = await res.json();
                // Store actual JWT token
                localStorage.setItem("token", data.access_token);

                // Log roles for debugging if needed
                console.log("Logged in role:", data.role);

                // Any role that isn't explicitly a teacher/student should be treated as admin in the dashboard.
                // In seed_db.py the role is 'super_admin' or 'school_admin'.
                const isAdmin = ["admin", "super_admin", "school_admin"].includes(data.role);
                const isFaculty = !isAdmin;

                localStorage.setItem("userRole", isAdmin ? "admin" : "faculty");
                localStorage.setItem("userName", data.full_name || "User");

                if (isFaculty) {
                    // Provide some default dummy assignments so other UI pages don't break
                    // if the user isn't found in the frontend mock store
                    const faculty = findFacultyByCredentials(email, password);
                    if (faculty) {
                        localStorage.setItem("facultyAssignments", JSON.stringify(faculty.assignments));
                    } else {
                        localStorage.setItem("facultyAssignments", JSON.stringify([{ class: "10", section: "A" }]));
                    }
                }

                router.push("/dashboard");
            } else {
                const errData = await res.json();
                setError(errData.detail || "Invalid credentials.");
            }
        } catch (err) {
            console.error("Login Error:", err);
            setError("Could not connect to server.");
        } finally {
            setLoading(false);
        }
    };

    const accentColor = role === "admin" ? "blue" : "indigo";

    return (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-2xl shadow-slate-200/50 w-full max-w-md transform transition-all duration-500 hover:shadow-blue-500/5">
            <div className="mb-10 text-center">
                <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
                    {role === "admin" ? "Administrator" : "Faculty"} Portal
                </h2>
                <p className="text-slate-500 text-sm leading-relaxed">
                    Please enter your verified credentials to access your secure workspace.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                        Email Address
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600/30 transition-all font-medium"
                        placeholder="name@school.edu"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                        Password
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600/30 transition-all font-medium"
                        placeholder="••••••••"
                    />
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm py-2 px-4 rounded-lg">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 rounded-xl font-bold text-white transition-all duration-300 ${loading
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : `bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-900/10 active:scale-[0.98]`
                        }`}
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Logging in...
                        </span>
                    ) : (
                        "Sign In"
                    )}
                </button>
            </form>

            <div className="mt-10 pt-8 border-t border-slate-100 flex items-center justify-center gap-6 text-sm">
                <a href="#" className="text-slate-400 hover:text-blue-600 font-semibold transition-colors">
                    Forgot Password?
                </a>
                <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                <a href="#" className="text-slate-400 hover:text-blue-600 font-semibold transition-colors">
                    Support Center
                </a>
            </div>
        </div>
    );
}
