"""Grading Worker — processes the GradingJob queue in the background."""

import asyncio
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from database import get_session_factory
from models.grading_job import GradingJob, JobStatus
from models.submission import StudentSubmission, ExtractedAnswer
from models.exam import Question, MarkingScheme
from models.evaluation import AIEvaluation
from services.ocr_service import OCRService
from services.ai_service import evaluate_answer

class GradingWorker:
    def __init__(self, worker_id: str = None, session_factory=None):
        self.worker_id = worker_id or str(uuid.uuid4())
        self.session_factory = session_factory or get_session_factory()
        self.is_running = False

    async def start(self):
        print(f"👷 Worker {self.worker_id} started. Polling for jobs...")
        self.is_running = True
        while self.is_running:
            await self.process_next_job()
            await asyncio.sleep(5)  # Poll interval

    async def process_next_job(self):
        async with self.session_factory() as db:
            # 1. Pick a pending job
            result = await db.execute(
                select(GradingJob)
                .where(GradingJob.status == JobStatus.pending)
                .order_by(GradingJob.priority.desc(), GradingJob.created_at.asc())
                .limit(1)
            )
            job = result.scalar_one_or_none()
            
            if not job:
                return

            print(f"📦 Processing Job {job.id} (Submission: {job.submission_id})")
            
            # 2. Mark as processing
            job.status = JobStatus.processing
            job.worker_id = self.worker_id
            await db.commit()

            try:
                # 3. Fetch submission details
                submission_res = await db.execute(
                    select(StudentSubmission).where(StudentSubmission.id == job.submission_id)
                )
                submission = submission_res.scalar_one()
                submission.grading_status = "processing"
                await db.commit()

                # 4. OCR Phase
                ocr_results = await OCRService.extract_text(submission.file_url)
                submission.ocr_status = "completed"
                await db.commit()

                # 5. AI Grading Phase
                total_score = 0.0
                
                # Get questions for the exam
                questions_res = await db.execute(
                    select(Question).where(Question.exam_id == submission.exam_id)
                )
                questions = questions_res.scalars().all()
                
                for q in questions:
                    # Find matching OCR block
                    block = next((b for b in ocr_results if b["question_number"] == q.question_number), None)
                    
                    if not block:
                        continue

                    # Get marking scheme
                    ms_res = await db.execute(
                        select(MarkingScheme).where(MarkingScheme.question_id == q.id)
                    )
                    ms = ms_res.scalar_one_or_none()
                    
                    # Store extracted answer
                    extracted = ExtractedAnswer(
                        submission_id=submission.id,
                        question_id=q.id,
                        extracted_text=block["extracted_text"],
                        ocr_confidence=block["confidence"]
                    )
                    db.add(extracted)
                    await db.flush()

                    # Evaluate with AI
                    eval_res = await evaluate_answer(
                        question_text=q.question_text,
                        model_answer=ms.model_answer if ms else "",
                        student_answer=block["extracted_text"],
                        max_marks=q.max_marks,
                        rubric=ms.rubric if ms else None
                    )

                    # Store evaluation
                    ai_eval = AIEvaluation(
                        submission_id=submission.id,
                        question_id=q.id,
                        extracted_answer_id=extracted.id,
                        score=eval_res["score"],
                        max_score=eval_res["max_score"],
                        feedback=eval_res["feedback"],
                        confidence=eval_res["confidence"],
                        flagged_for_review=eval_res["flagged_for_review"]
                    )
                    db.add(ai_eval)
                    total_score += eval_res["score"]

                # 6. Finalize Submission & Job
                submission.total_score = total_score
                submission.grading_status = "evaluated"
                
                job.status = JobStatus.completed
                await db.commit()
                print(f"✅ Job {job.id} completed. Score: {total_score}")

            except Exception as e:
                print(f"❌ Job {job.id} failed: {str(e)}")
                job.status = JobStatus.failed
                job.error_message = str(e)
                job.attempts += 1
                await db.commit()

if __name__ == "__main__":
    worker = GradingWorker()
    asyncio.run(worker.start())
