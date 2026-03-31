"""Test Ollama cloud API via curl.exe"""
import asyncio
import json
import subprocess
import tempfile
import os

API_KEY = "b8134918cf5842bcb2ccf603853d2547.QXV-XouUhwiwcrY6dcyyv8D5"

async def test():
    url = "https://ollama.com/api/chat"
    payload = {
        "model": "gemma3:4b",
        "messages": [{"role": "user", "content": "Say hello in one word"}],
        "stream": False
    }
    
    with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False, encoding='utf-8') as f:
        json.dump(payload, f)
        temp_path = f.name
    
    print(f"Calling Ollama cloud with gemma3:4b...")
    
    cmd = [
        "curl.exe", "-s", "--max-time", "120",
        "-X", "POST", url,
        "-H", "Content-Type: application/json",
        "-H", f"Authorization: Bearer {API_KEY}",
        "-d", f"@{temp_path}"
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=130)
    os.unlink(temp_path)
    
    print(f"Return code: {result.returncode}")
    print(f"Stdout length: {len(result.stdout)}")
    if result.stdout:
        print(f"Response: {result.stdout[:500]}")
        data = json.loads(result.stdout)
        content = data.get("message", {}).get("content", "NO CONTENT")
        print(f"\n✅ AI Response: {content}")
    else:
        print(f"Stderr: {result.stderr[:200]}")
        print("❌ No response")

asyncio.run(test())
