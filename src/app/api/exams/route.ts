import { NextResponse } from "next/server";

/**
 * GET /api/exams — List all exams
 * POST /api/exams — Create a new exam
 *
 * These are stubs that return mock data.
 * In production, these will connect to the FastAPI backend.
 */

const mockExams = [
    { id: "EX001", name: "Physics Midterm 2025", subject: "Physics", class: "10A", status: "completed" },
    { id: "EX002", name: "Chemistry Final Exam", subject: "Chemistry", class: "9B", status: "active" },
    { id: "EX003", name: "Mathematics Quarterly", subject: "Mathematics", class: "12A", status: "active" },
];

export async function GET() {
    return NextResponse.json({
        success: true,
        data: mockExams,
        total: mockExams.length,
    });
}

export async function POST(request: Request) {
    const body = await request.json();

    // Stub: In production, validate and persist to database
    const newExam = {
        id: `EX${String(Date.now()).slice(-4)}`,
        ...body,
        status: "draft",
        createdAt: new Date().toISOString(),
    };

    return NextResponse.json(
        { success: true, data: newExam },
        { status: 201 }
    );
}
