import subprocess

raw = None
try:
    print(raw[:500])
except Exception as e:
    print("Error:", type(e).__name__, str(e))
