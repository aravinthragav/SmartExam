import sqlite3

def mega_audit():
    conn = sqlite3.connect("test.db")
    cursor = conn.cursor()
    
    tables_to_check = {
        "student_submissions": [
            "id", "exam_id", "student_name", "student_id_external", "student_user_id", 
            "file_url", "file_type", "file_size_bytes", "page_count", "ocr_status", 
            "ocr_confidence", "ocr_text", "grading_status", "total_score", "max_score", 
            "submitted_at", "processed_at", "created_at"
        ],
        "exams": [
            "id", "school_id", "created_by", "class_id", "section_id", "subject_id", 
            "name", "description", "total_marks", "duration_min", "exam_date", 
            "status", "settings", "created_at", "updated_at", "deleted_at"
        ],
        "students": [
            "id", "user_id", "school_id", "roll_number", "parent_name", "date_of_birth", 
            "whatsapp_number", "address", "academic_year_id", "class_id", "section_id", 
            "profile_pic", "is_active", "created_at", "updated_at"
        ],
        "ai_evaluations": [
            "id", "extracted_answer_id", "question_id", "submission_id", "score", 
            "max_score", "feedback", "strengths", "missing_points", "improvement_suggestions", 
            "confidence", "ai_model", "ai_prompt_version", "response_json", "processing_time_ms", 
            "flagged_for_review", "flag_reason", "binary_rubric_results", "leniency_level", 
            "handwriting_notes", "visual_mapping_data", "created_at"
        ]
    }
    
    for table, expected_cols in tables_to_check.items():
        print(f"Checking table: {table}")
        cursor.execute(f"PRAGMA table_info({table})")
        actual_cols = [col[1] for col in cursor.fetchall()]
        
        for col in expected_cols:
            if col not in actual_cols:
                print(f"  MISSING COLUMN: {table}.{col}")
                # We add as nullable for safety since data already exists
                cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col} TEXT")
                print(f"  Added {col} to {table}")
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    mega_audit()
