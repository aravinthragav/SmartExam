import sqlite3

def list_tables():
    conn = sqlite3.connect("test.db")
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    print("Tables in test.db:")
    for t in tables:
        print(t[0])
    conn.close()

if __name__ == "__main__":
    list_tables()
