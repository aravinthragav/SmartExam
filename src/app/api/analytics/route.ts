import { NextResponse } from "next/server";

/**
 * GET /api/analytics — Retrieve analytics data
 *
 * Stub returning mock analytics.
 * In production, this aggregates from the database.
 */

export async function GET() {
    return NextResponse.json({
        success: true,
        data: {
            totalExams: 24,
            totalPapersGraded: 1248,
            averageScore: 72.4,
            aiConfidence: 0.942,
            teacherOverrideRate: 0.038,
            avgGradingTimeMs: 4200,
            scoreDistribution: {
                "90-100": 18,
                "70-89": 35,
                "50-69": 28,
                "below-50": 19,
            },
            monthlyTrend: [
                { month: "Sep", papers: 85 },
                { month: "Oct", papers: 120 },
                { month: "Nov", papers: 95 },
                { month: "Dec", papers: 140 },
                { month: "Jan", papers: 160 },
                { month: "Feb", papers: 180 },
            ],
            subjectPerformance: [
                { subject: "Physics", avgScore: 72 },
                { subject: "Chemistry", avgScore: 68 },
                { subject: "Mathematics", avgScore: 81 },
                { subject: "Biology", avgScore: 75 },
                { subject: "English", avgScore: 85 },
            ],
        },
    });
}
