import sqlite3

def fix_schema():
    conn = sqlite3.connect("test.db")
    cursor = conn.cursor()
    
    # Check current columns
    cursor.execute("PRAGMA table_info(ai_evaluations)")
    columns = [col[1] for col in cursor.fetchall()]
    
    if "submission_id" not in columns:
        print("Missing submission_id in ai_evaluations. Adding it...")
        # Since SQLite doesn't support adding non-null columns without a default, we add it as nullable first
        cursor.execute("ALTER TABLE ai_evaluations ADD COLUMN submission_id CHAR(32)")
        conn.commit()
        print("Column added.")
    else:
        print("submission_id already exists in ai_evaluations.")
        
    conn.close()

if __name__ == "__main__":
    fix_schema()
