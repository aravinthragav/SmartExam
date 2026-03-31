-- ===============================================================
-- ExamAI SaaS Platform — Seed Data
-- Run after schema.sql to populate initial development data
-- ===============================================================

-- 1. Create a default school
INSERT INTO schools (id, name, code, city, state, email, subscription_tier, max_teachers, max_exams_month)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Springfield Academy',
    'springfield-academy',
    'Bangalore',
    'Karnataka',
    'admin@springfield.edu',
    'pro',
    20,
    100
);

-- 2. Create admin and teacher users (password: "examai2025" hashed with pgcrypto)
INSERT INTO users (id, school_id, email, password_hash, full_name, role) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'admin@springfield.edu', crypt('examai2025', gen_salt('bf')), 'Admin User', 'school_admin'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'sharma@springfield.edu', crypt('examai2025', gen_salt('bf')), 'Dr. Sharma', 'teacher'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'patel@springfield.edu', crypt('examai2025', gen_salt('bf')), 'Mrs. Patel', 'teacher'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'singh@springfield.edu', crypt('examai2025', gen_salt('bf')), 'Mr. Singh', 'teacher');

-- 3. Create classes
INSERT INTO classes (id, school_id, name, display_name) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '9', 'Class 9'),
('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '10', 'Class 10'),
('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '11', 'Class 11'),
('c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', '12', 'Class 12');

-- 4. Create sections
INSERT INTO sections (id, class_id, name, student_count) VALUES
('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'A', 32),
('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'B', 30),
('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000002', 'C', 28),
('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001', 'A', 26),
('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001', 'B', 28);

-- 5. Create subjects
INSERT INTO subjects (id, school_id, name, code, class_id, teacher_id) VALUES
('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Physics', 'PHY', 'c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002'),
('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Chemistry', 'CHE', 'c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003'),
('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Mathematics', 'MAT', 'c0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000004');

-- 6. Create a textbook
INSERT INTO textbooks (id, school_id, uploaded_by, title, subject_id, class_id, file_url, page_count, status) VALUES
('f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'NCERT Physics — Class 10', 'e0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', '/storage/textbooks/physics-10.pdf', 248, 'active');

-- 7. Create chapters for the textbook
INSERT INTO chapters (id, textbook_id, chapter_number, title, start_page, end_page, sort_order) VALUES
('10000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 1, 'Light — Reflection and Refraction', 1, 48, 1),
('10000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 2, 'Human Eye and Colourful World', 49, 84, 2),
('10000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', 3, 'Electricity', 85, 132, 3);

-- 8. Create lessons
INSERT INTO lessons (id, chapter_id, lesson_number, title, start_page, end_page, sort_order) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1, 'Reflection of Light', 1, 12, 1),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 2, 'Spherical Mirrors', 13, 22, 2),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 3, 'Refraction of Light', 23, 34, 3),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 4, 'Lenses', 35, 48, 4),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 1, 'The Human Eye', 49, 58, 1),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', 2, 'Defects of Vision', 59, 66, 2),
('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000003', 1, 'Electric Current and Circuit', 85, 96, 1),
('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000003', 2, 'Ohm''s Law', 97, 108, 2);

-- 9. Create a sample exam
INSERT INTO exams (id, school_id, created_by, class_id, section_id, subject_id, name, total_marks, duration_min, exam_date, status) VALUES
('30000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 'Physics Midterm 2025', 80, 180, '2025-02-28', 'completed');

-- 10. Create a subscription
INSERT INTO subscriptions (school_id, plan, price_monthly, starts_at, expires_at) VALUES
('a0000000-0000-0000-0000-000000000001', 'pro', 49.99, '2025-01-01', '2026-01-01');

-- Done!
SELECT 'Seed data inserted successfully' AS status;
