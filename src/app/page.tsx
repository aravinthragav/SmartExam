"use client";

import React, { useState } from "react";
import LoginCard from "@/components/auth/LoginCard";
import RoleSelector from "@/components/auth/RoleSelector";

/**
 * Root page: Login portal for Admin and Faculty.
 */
export default function Home() {
  const [role, setRole] = useState<"admin" | "faculty">("admin");

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50 flex flex-col items-center justify-center font-sans">
      {/* Sophisticated Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, #cbd5e1 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-50/50 via-transparent to-indigo-50/50" />
      </div>

      {/* Header / Logo */}
      <div className="absolute top-10 left-10 z-10 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-xl font-extrabold shadow-xl shadow-blue-500/20 transform hover:rotate-6 transition-transform cursor-default">
          E
        </div>
        <div className="flex flex-col -gap-1">
          <div className="text-2xl font-black text-slate-900 tracking-tight leading-none">ExamAI</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Intelligent Assessment</div>
        </div>
      </div>

      <main className="relative z-10 w-full max-w-[460px] px-6">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Welcome Back</h1>
          <p className="text-slate-500 text-base max-w-[280px] mx-auto leading-relaxed">
            Select your role to continue to the assessment platform
          </p>
        </div>

        {/* The original LoginCard and RoleSelector logic needs to be re-integrated here */}
        {/* Assuming the user wants to keep the role selection functionality */}
        <RoleSelector selectedRole={role} onRoleChange={(r) => setRole(r)} />
        <LoginCard role={role} />

        {/* Professional Trust Elements */}
        <div className="mt-12 flex flex-col items-center gap-6">
          <div className="flex items-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center text-[10px] text-white font-bold">✓</div>
              <span className="text-xs font-bold text-slate-900 tracking-wider uppercase">AES-256 Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center text-[10px] text-white font-bold">✓</div>
              <span className="text-xs font-bold text-slate-900 tracking-wider uppercase">GDPR Compliant</span>
            </div>
          </div>

          <footer className="text-center">
            <p className="text-slate-400 text-[11px] font-medium tracking-wide">
              &copy; 2024 ExamAI Assessment Systems. All rights reserved.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
