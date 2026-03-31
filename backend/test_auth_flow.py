import httpx
import asyncio
import json

BASE_URL = "http://localhost:8000/api/v1"

async def test_flow():
    async with httpx.AsyncClient() as client:
        # 1. Login as Admin
        print("Logging in as Admin...")
        login_res = await client.post(f"{BASE_URL}/auth/login", json={
            "email": "admin@examai.com",
            "password": "admin123"
        })
        if login_res.status_code != 200:
            print(f"Admin Login Failed: {login_res.status_code} - {login_res.text}")
            return
        
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Admin Login Successful.")

        # 2. Create Faculty
        print("Creating Faculty...")
        faculty_email = "manual@examai.com"
        create_res = await client.post(f"{BASE_URL}/faculty", json={
            "full_name": "Manual Faculty",
            "email": faculty_email,
            "password": "Password123!",
            "department": "IT",
            "is_active": True,
            "section_ids": []
        }, headers=headers)
        
        if create_res.status_code != 201:
            print(f"Faculty Creation Failed: {create_res.status_code} - {create_res.text}")
            if create_res.status_code == 400 and "Email already registered" in create_res.text:
                print("Faculty already exists, proceeding to login test.")
            else:
                return
        else:
            print("Faculty Created Successful.")

        # 3. Login as Faculty
        print("Logging in as Faculty...")
        fac_login_res = await client.post(f"{BASE_URL}/auth/login", json={
            "email": faculty_email,
            "password": "Password123!"
        })
        
        if fac_login_res.status_code == 200:
            print("Faculty Login Successful!")
            print(fac_login_res.json())
        else:
            print(f"Faculty Login Failed: {fac_login_res.status_code} - {fac_login_res.text}")

if __name__ == "__main__":
    asyncio.run(test_flow())
