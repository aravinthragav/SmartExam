"use client";

import React from "react";

interface RoleSelectorProps {
    selectedRole: "admin" | "faculty";
    onRoleChange: (role: "admin" | "faculty") => void;
}

export default function RoleSelector({ selectedRole, onRoleChange }: RoleSelectorProps) {
    return (
        <div className="flex p-1.5 bg-slate-200/50 rounded-2xl border border-slate-200/60 mb-10 shadow-sm">
            <button
                type="button"
                onClick={() => onRoleChange("admin")}
                className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold tracking-tight transition-all duration-300 ${selectedRole === "admin"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700 hover:bg-white/40"
                    }`}
            >
                Administrator
            </button>
            <button
                type="button"
                onClick={() => onRoleChange("faculty")}
                className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold tracking-tight transition-all duration-300 ${selectedRole === "faculty"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700 hover:bg-white/40"
                    }`}
            >
                Faculty Member
            </button>
        </div>
    );
}
