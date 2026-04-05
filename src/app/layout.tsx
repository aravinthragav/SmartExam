import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ExamAI — Intelligent Exam Paper Correction",
  description:
    "AI-powered SaaS platform for automated school exam paper evaluation. Upload answer sheets, get instant AI grading with rubric adherence, and generate detailed analytics.",
  keywords: [
    "exam correction",
    "AI grading",
    "school exam",
    "automated evaluation",
    "OCR",
    "education technology",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
