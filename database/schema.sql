-- ===============================================================
-- ExamAI SaaS Platform — PostgreSQL Database Schema
-- Version: 1.0
-- Description: Complete schema for AI-based school exam paper
--              correction with multi-tenant support, textbook
--              management, question paper generation, grading,
--              and analytics.
-- ===============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ───────────────────────────────────────────────────────
-- 1. SCHOOLS (Multi-tenant root)
-- ───────────────────────────────────────────────────────
CREATE TABLE schools (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(50) UNIQUE NOT NULL,           -- short slug e.g. "springfield-academy"
    address         TEXT,
    city            VARCHAR(100),
    state           VARCHAR(100),
    country         VARCHAR(100) DEFAULT 'India',
    phone           VARCHAR(20),
    email           VARCHAR(255),
    logo_url        TEXT,
    subscription_tier VARCHAR(30) DEFAULT 'free',          -- free | basic | pro | enterprise
    max_teachers    INT DEFAULT 5,
    max_exams_month INT DEFAULT 10,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ                            -- soft delete
);

CREATE INDEX idx_schools_code ON schools(code);
CREATE INDEX idx_schools_active ON schools(is_active) WHERE deleted_at IS NULL;

-- ───────────────────────────────────────────────────────
-- 2. USERS (Admin + Teacher + Student)
-- ───────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('super_admin', 'school_admin', 'teacher', 'student');

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID REFERENCES schools(id) ON DELETE CASCADE,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'teacher',
    avatar_url      TEXT,
    phone           VARCHAR(20),
    is_active       BOOLEAN DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_users_school ON users(school_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ───────────────────────────────────────────────────────
-- 3. CLASSES & SECTIONS
-- ───────────────────────────────────────────────────────
CREATE TABLE classes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name            VARCHAR(50) NOT NULL,                  -- e.g. "10", "12"
    display_name    VARCHAR(100),                          -- e.g. "Class 10"
    academic_year   VARCHAR(20) NOT NULL DEFAULT '2025-26',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(school_id, name, academic_year)
);

CREATE TABLE sections (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id        UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    name            VARCHAR(10) NOT NULL,                  -- e.g. "A", "B", "C"
    class_teacher_id UUID REFERENCES users(id),
    student_count   INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(class_id, name)
);

CREATE INDEX idx_sections_class ON sections(class_id);

-- ───────────────────────────────────────────────────────
-- 4. SUBJECTS
-- ───────────────────────────────────────────────────────
CREATE TABLE subjects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,                 -- e.g. "Physics"
    code            VARCHAR(20),                           -- e.g. "PHY"
    class_id        UUID REFERENCES classes(id),           -- subject can be tied to a class
    teacher_id      UUID REFERENCES users(id),             -- primary teacher
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(school_id, name, class_id)
);

CREATE INDEX idx_subjects_school ON subjects(school_id);
CREATE INDEX idx_subjects_class ON subjects(class_id);

-- ───────────────────────────────────────────────────────
-- 5. TEXTBOOKS
-- ───────────────────────────────────────────────────────
CREATE TABLE textbooks (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    uploaded_by     UUID NOT NULL REFERENCES users(id),
    title           VARCHAR(500) NOT NULL,
    subject_id      UUID REFERENCES subjects(id),
    class_id        UUID REFERENCES classes(id),
    file_url        TEXT NOT NULL,                         -- S3 / storage path
    file_size_bytes BIGINT,
    page_count      INT DEFAULT 0,
    status          VARCHAR(30) DEFAULT 'processing',      -- processing | active | error
    extraction_log  JSONB,                                 -- OCR / extraction metadata
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_textbooks_school ON textbooks(school_id);
CREATE INDEX idx_textbooks_subject ON textbooks(subject_id);
CREATE INDEX idx_textbooks_class ON textbooks(class_id);
CREATE INDEX idx_textbooks_status ON textbooks(status);

-- ───────────────────────────────────────────────────────
-- 6. CHAPTERS (extracted from textbooks)
-- ───────────────────────────────────────────────────────
CREATE TABLE chapters (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    textbook_id     UUID NOT NULL REFERENCES textbooks(id) ON DELETE CASCADE,
    chapter_number  INT NOT NULL,
    title           VARCHAR(500) NOT NULL,
    start_page      INT,
    end_page        INT,
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chapters_textbook ON chapters(textbook_id);

-- ───────────────────────────────────────────────────────
-- 7. LESSONS (sub-sections within chapters)
-- ───────────────────────────────────────────────────────
CREATE TABLE lessons (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chapter_id      UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
    lesson_number   INT NOT NULL,
    title           VARCHAR(500) NOT NULL,
    start_page      INT,
    end_page        INT,
    content_text    TEXT,                                   -- extracted raw text
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lessons_chapter ON lessons(chapter_id);

-- ───────────────────────────────────────────────────────
-- 8. EXAMS
-- ───────────────────────────────────────────────────────
CREATE TYPE exam_status AS ENUM ('draft', 'active', 'completed', 'archived');

CREATE TABLE exams (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    created_by      UUID NOT NULL REFERENCES users(id),
    class_id        UUID REFERENCES classes(id),
    section_id      UUID REFERENCES sections(id),
    subject_id      UUID REFERENCES subjects(id),
    name            VARCHAR(500) NOT NULL,
    description     TEXT,
    total_marks     INT NOT NULL DEFAULT 100,
    duration_min    INT DEFAULT 180,                       -- exam duration in minutes
    exam_date       DATE,
    status          exam_status DEFAULT 'draft',
    settings        JSONB DEFAULT '{}',                    -- grading strictness, AI model, etc.
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_exams_school ON exams(school_id);
CREATE INDEX idx_exams_class ON exams(class_id);
CREATE INDEX idx_exams_subject ON exams(subject_id);
CREATE INDEX idx_exams_status ON exams(status);
CREATE INDEX idx_exams_created_by ON exams(created_by);

-- ───────────────────────────────────────────────────────
-- 9. QUESTIONS (within an exam, linked to chapters/lessons)
-- ───────────────────────────────────────────────────────
CREATE TYPE question_type AS ENUM ('mcq', 'short_answer', 'long_answer', 'true_false', 'fill_blank');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');

CREATE TABLE questions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id         UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    chapter_id      UUID REFERENCES chapters(id),
    lesson_id       UUID REFERENCES lessons(id),
    question_number INT NOT NULL,
    question_text   TEXT NOT NULL,
    question_type   question_type NOT NULL DEFAULT 'short_answer',
    difficulty      difficulty_level DEFAULT 'medium',
    max_marks       INT NOT NULL DEFAULT 1,
    marks_breakdown JSONB,                                 -- sub-parts, marking criteria
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_questions_exam ON questions(exam_id);
CREATE INDEX idx_questions_chapter ON questions(chapter_id);
CREATE INDEX idx_questions_type ON questions(question_type);

-- ───────────────────────────────────────────────────────
-- 10. MARKING SCHEMES  (model answers per question)
-- ───────────────────────────────────────────────────────
CREATE TABLE marking_schemes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id     UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    model_answer    TEXT NOT NULL,
    rubric          JSONB NOT NULL DEFAULT '[]',            -- structured rubric criteria
    keywords        TEXT[],                                 -- key phrases for matching
    acceptable_alternatives TEXT[],                         -- alternate correct answers
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_marking_schemes_question ON marking_schemes(question_id);

-- ───────────────────────────────────────────────────────
-- 11. GENERATED QUESTION PAPERS
-- ───────────────────────────────────────────────────────
CREATE TABLE generated_papers (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    created_by      UUID NOT NULL REFERENCES users(id),
    exam_id         UUID REFERENCES exams(id),             -- linked exam (optional)
    class_id        UUID REFERENCES classes(id),
    section_id      UUID REFERENCES sections(id),
    subject_id      UUID REFERENCES subjects(id),
    title           VARCHAR(500) NOT NULL,
    total_marks     INT NOT NULL,
    duration_min    INT NOT NULL,
    difficulty      difficulty_level DEFAULT 'mixed',
    config          JSONB NOT NULL DEFAULT '{}',            -- question type counts, etc.
    selected_chapters UUID[],                              -- chapters used
    selected_lessons UUID[],                               -- lessons used
    generated_content JSONB,                               -- the full generated paper
    pdf_url         TEXT,                                   -- stored PDF
    ai_model_used   VARCHAR(50),
    generation_time_ms INT,
    status          VARCHAR(30) DEFAULT 'generating',      -- generating | ready | error
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_generated_papers_school ON generated_papers(school_id);
CREATE INDEX idx_generated_papers_class ON generated_papers(class_id);
CREATE INDEX idx_generated_papers_subject ON generated_papers(subject_id);

-- ───────────────────────────────────────────────────────
-- 12. STUDENT SUBMISSIONS
-- ───────────────────────────────────────────────────────
CREATE TABLE student_submissions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id         UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    student_name    VARCHAR(255) NOT NULL,
    student_id_external VARCHAR(100),                      -- roll number, etc.
    student_user_id UUID REFERENCES users(id),             -- if student has account
    file_url        TEXT NOT NULL,
    file_type       VARCHAR(20) DEFAULT 'pdf',             -- pdf | image
    file_size_bytes BIGINT,
    page_count      INT DEFAULT 1,
    ocr_status      VARCHAR(30) DEFAULT 'pending',         -- pending | processing | done | error
    ocr_confidence  FLOAT,                                 -- 0.0–1.0
    ocr_text        TEXT,                                   -- raw extracted text
    grading_status  VARCHAR(30) DEFAULT 'pending',         -- pending | processing | evaluated | reviewed
    total_score     FLOAT,
    max_score       INT,
    submitted_at    TIMESTAMPTZ DEFAULT NOW(),
    processed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_submissions_exam ON student_submissions(exam_id);
CREATE INDEX idx_submissions_grading ON student_submissions(grading_status);
CREATE INDEX idx_submissions_student ON student_submissions(student_user_id);

-- ───────────────────────────────────────────────────────
-- 13. EXTRACTED ANSWERS (per question from submission)
-- ───────────────────────────────────────────────────────
CREATE TABLE extracted_answers (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id   UUID NOT NULL REFERENCES student_submissions(id) ON DELETE CASCADE,
    question_id     UUID NOT NULL REFERENCES questions(id),
    extracted_text  TEXT,
    ocr_confidence  FLOAT,
    bounding_box    JSONB,                                  -- coordinates on the scanned page
    page_number     INT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_extracted_answers_submission ON extracted_answers(submission_id);
CREATE INDEX idx_extracted_answers_question ON extracted_answers(question_id);

-- ───────────────────────────────────────────────────────
-- 14. AI EVALUATIONS (AI grading result per answer)
-- ───────────────────────────────────────────────────────
CREATE TABLE ai_evaluations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    extracted_answer_id UUID NOT NULL REFERENCES extracted_answers(id) ON DELETE CASCADE,
    question_id     UUID NOT NULL REFERENCES questions(id),
    submission_id   UUID NOT NULL REFERENCES student_submissions(id),
    score           FLOAT NOT NULL,
    max_score       INT NOT NULL,
    feedback        TEXT,
    strengths       TEXT[],
    missing_points  TEXT[],
    improvement_suggestions TEXT[],
    confidence      FLOAT,                                 -- 0.0–1.0
    ai_model        VARCHAR(50),
    ai_prompt_version VARCHAR(20),
    response_json   JSONB,                                 -- full AI response
    processing_time_ms INT,
    flagged_for_review BOOLEAN DEFAULT FALSE,
    flag_reason     VARCHAR(100),                           -- low confidence, blank, etc.
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_evaluations_submission ON ai_evaluations(submission_id);
CREATE INDEX idx_ai_evaluations_question ON ai_evaluations(question_id);
CREATE INDEX idx_ai_evaluations_flagged ON ai_evaluations(flagged_for_review) WHERE flagged_for_review = TRUE;

-- ───────────────────────────────────────────────────────
-- 15. TEACHER OVERRIDES
-- ───────────────────────────────────────────────────────
CREATE TABLE teacher_overrides (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ai_evaluation_id UUID NOT NULL REFERENCES ai_evaluations(id) ON DELETE CASCADE,
    teacher_id      UUID NOT NULL REFERENCES users(id),
    original_score  FLOAT NOT NULL,
    override_score  FLOAT NOT NULL,
    reason          TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_overrides_teacher ON teacher_overrides(teacher_id);
CREATE INDEX idx_overrides_evaluation ON teacher_overrides(ai_evaluation_id);

-- ───────────────────────────────────────────────────────
-- 16. GRADING JOBS (queue for async processing)
-- ───────────────────────────────────────────────────────
CREATE TYPE job_status AS ENUM ('pending', 'queued', 'processing', 'completed', 'failed', 'cancelled');

CREATE TABLE grading_jobs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id   UUID NOT NULL REFERENCES student_submissions(id) ON DELETE CASCADE,
    job_type        VARCHAR(30) NOT NULL DEFAULT 'full',   -- full | single_question | re_grade
    status          job_status DEFAULT 'pending',
    priority        INT DEFAULT 0,                         -- higher = sooner
    worker_id       VARCHAR(100),                          -- which worker picked it
    attempts        INT DEFAULT 0,
    max_attempts    INT DEFAULT 3,
    error_message   TEXT,
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_grading_jobs_status ON grading_jobs(status);
CREATE INDEX idx_grading_jobs_submission ON grading_jobs(submission_id);
CREATE INDEX idx_grading_jobs_priority ON grading_jobs(priority DESC, created_at ASC)
    WHERE status IN ('pending', 'queued');

-- ───────────────────────────────────────────────────────
-- 17. SUBSCRIPTIONS & BILLING
-- ───────────────────────────────────────────────────────
CREATE TABLE subscriptions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    plan            VARCHAR(30) NOT NULL DEFAULT 'free',
    price_monthly   DECIMAL(10,2) DEFAULT 0.00,
    billing_cycle   VARCHAR(20) DEFAULT 'monthly',
    starts_at       DATE NOT NULL,
    expires_at      DATE,
    is_active       BOOLEAN DEFAULT TRUE,
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_school ON subscriptions(school_id);
CREATE INDEX idx_subscriptions_active ON subscriptions(is_active) WHERE is_active = TRUE;

-- ───────────────────────────────────────────────────────
-- 18. AUDIT LOG
-- ───────────────────────────────────────────────────────
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID REFERENCES schools(id),
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(100) NOT NULL,                  -- e.g. "exam.created", "grade.overridden"
    entity_type     VARCHAR(50),                            -- e.g. "exam", "submission", "user"
    entity_id       UUID,
    old_values      JSONB,
    new_values      JSONB,
    ip_address      INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_school ON audit_logs(school_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ───────────────────────────────────────────────────────
-- 19. API KEYS (per school)
-- ───────────────────────────────────────────────────────
CREATE TABLE api_keys (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    created_by      UUID NOT NULL REFERENCES users(id),
    key_hash        TEXT NOT NULL,                          -- hashed key
    key_prefix      VARCHAR(10) NOT NULL,                   -- first chars for display
    label           VARCHAR(100),
    permissions     TEXT[] DEFAULT '{}',
    last_used_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_api_keys_school ON api_keys(school_id);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);

-- ───────────────────────────────────────────────────────
-- 20. UPDATED_AT TRIGGER (auto-update timestamps)
-- ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER set_updated_at BEFORE UPDATE ON schools
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON textbooks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON exams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON marking_schemes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ───────────────────────────────────────────────────────
-- 21. ROW-LEVEL SECURITY (multi-tenant isolation)
-- ───────────────────────────────────────────────────────
-- Enable RLS on key tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE textbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluations ENABLE ROW LEVEL SECURITY;

-- Example policy: users can only see rows from their school
CREATE POLICY school_isolation_users ON users
    USING (school_id = current_setting('app.current_school_id')::UUID);

CREATE POLICY school_isolation_exams ON exams
    USING (school_id = current_setting('app.current_school_id')::UUID);

CREATE POLICY school_isolation_textbooks ON textbooks
    USING (school_id = current_setting('app.current_school_id')::UUID);

-- ───────────────────────────────────────────────────────
-- DONE. Schema ready for ExamAI SaaS platform.
-- ───────────────────────────────────────────────────────
