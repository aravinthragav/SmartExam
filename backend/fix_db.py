
import asyncio
import sqlite3
import os

async def fix_db():
    # Based on .env: DATABASE_URL=sqlite+aiosqlite:///./test.db
    # If run in backend/, it should be test.db
    db_path = "test.db"
    if not os.path.exists(db_path):
        db_path = "backend/test.db"
        
    if not os.path.exists(db_path):
        print(f"Error: Database file not found at {db_path}")
        return
        
    print(f"Checking database at: {db_path}")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check classes table
    cursor.execute("PRAGMA table_info(classes)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "academic_year_id" not in columns:
        print("Adding academic_year_id to classes table...")
        cursor.execute("ALTER TABLE classes ADD COLUMN academic_year_id CHAR(32)")
        
    if "display_name" not in columns:
        print("Adding display_name to classes table...")
        cursor.execute("ALTER TABLE classes ADD COLUMN display_name VARCHAR(100)")

    conn.commit()
    conn.close()
    print("Database sync complete.")

if __name__ == "__main__":
    asyncio.run(fix_db())
