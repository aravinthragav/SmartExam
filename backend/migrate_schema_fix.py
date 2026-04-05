import sqlite3

def migrate_ai_evaluations():
    conn = sqlite3.connect("test.db")
    cursor = conn.cursor()
    
    # Check current columns
    cursor.execute("PRAGMA table_info(ai_evaluations)")
    columns = [col[1] for col in cursor.fetchall()]
    
    missing_columns = [
        ("submission_id", "CHAR(32)"), # Re-confirming
        ("binary_rubric_results", "JSON"),
        ("leniency_level", "VARCHAR(20) DEFAULT 'Standard'"),
        ("handwriting_notes", "TEXT"),
        ("visual_mapping_data", "JSON")
    ]
    
    for col_name, col_type in missing_columns:
        if col_name not in columns:
            print(f"Adding missing column: {col_name}...")
            try:
                cursor.execute(f"ALTER TABLE ai_evaluations ADD COLUMN {col_name} {col_type}")
                print(f"Column {col_name} added.")
            except Exception as e:
                print(f"Error adding {col_name}: {e}")
        else:
            print(f"Column {col_name} already exists.")
            
    conn.commit()
    conn.close()

if __name__ == "__main__":
    migrate_ai_evaluations()
