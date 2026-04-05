import sqlite3

def check_schema():
    conn = sqlite3.connect("test.db")
    cursor = conn.cursor()
    
    print("--- ai_evaluations columns ---")
    cursor.execute("PRAGMA table_info(ai_evaluations)")
    for col in cursor.fetchall():
        print(col)
        
    print("\n--- student_submissions columns ---")
    cursor.execute("PRAGMA table_info(student_submissions)")
    for col in cursor.fetchall():
        print(col)
        
    conn.close()

if __name__ == "__main__":
    check_schema()
