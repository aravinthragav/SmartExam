import { NextResponse } from "next/server";

/**
 * POST /api/grading — Submit papers for AI grading
 * GET /api/grading — Get grading queue status
 *
 * Stubs for AI grading pipeline integration.
 * In production, POST will enqueue grading jobs via Redis/RabbitMQ.
 */

export async function GET() {
    const queue = [
        { id: "GR001", student: "Aarav Mehta", status: "processing", progress: 65, confidence: null },
        { id: "GR002", student: "Priya Sharma", status: "evaluated", progress: 100, confidence: 0.94 },
        { id: "GR003", student: "Rohan Gupta", status: "evaluated", progress: 100, confidence: 0.88 },
    ];

    return NextResponse.json({
        success: true,
        data: queue,
        processing: 1,
        evaluated: 2,
        total: queue.length,
    });
}

export async function POST(request: Request) {
    const formData = await request.formData();
    const files = formData.getAll("papers");

    // Stub: In production, upload files to S3/storage and enqueue grading jobs
    const jobs = files.map((file, i) => ({
        id: `GR${String(Date.now()).slice(-4)}_${i}`,
        filename: file instanceof File ? file.name : `file_${i}`,
        status: "pending",
        queuedAt: new Date().toISOString(),
    }));

    return NextResponse.json(
        {
            success: true,
            message: `${files.length} paper(s) queued for AI grading`,
            jobs,
        },
        { status: 202 }
    );
}
