import asyncio
import http.client
import json

def test():
    conn = http.client.HTTPConnection("127.0.0.1", 8000)
    
    # Login to get a valid token
    payload = json.dumps({"email": "admin_tester@test.com", "password": "password"})
    headers = {"Content-Type": "application/json"}
    conn.request("POST", "/api/v1/auth/login", payload, headers)
    res = conn.getresponse()
    if res.status != 200:
        print(f"Login failed: {res.status} {res.read().decode('utf-8')}")
        return
        
    data = json.loads(res.read().decode('utf-8'))
    token = data.get("access_token")
    print("Got token")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test students
    conn.request("GET", "/api/v1/students", headers=headers)
    res = conn.getresponse()
    print(f"GET /students: {res.status} {res.read().decode('utf-8')[:200]}")
    
    # Test analytics
    conn.request("GET", "/api/v1/analytics/evaluations", headers=headers)
    res = conn.getresponse()
    print(f"GET /analytics: {res.status} {res.read().decode('utf-8')[:200]}")

if __name__ == "__main__":
    test()
