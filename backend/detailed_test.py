import asyncio
from sqlalchemy import select
from database import get_session_factory
from models.user import User
from services.auth_service import create_access_token

async def get_test_token():
    session_factory = get_session_factory()
    async with session_factory() as db:
        user = (await db.execute(select(User).where(User.email == "admin_tester@test.com"))).scalar_one_or_none()
        if not user:
            print("User not found!")
            return None
        token = create_access_token({"sub": str(user.id), "role": user.role.value})
        print(f"Token: {token}")
        return token

if __name__ == "__main__":
    token = asyncio.run(get_test_token())
    if token:
        import os
        print("\n-- Students (No Slash) --")
        os.system(f"curl.exe -i http://127.0.0.1:8000/api/v1/students -H \"Authorization: Bearer {token}\"")
        print("\n-- Students (With Slash) --")
        os.system(f"curl.exe -i http://127.0.0.1:8000/api/v1/students/ -H \"Authorization: Bearer {token}\"")
        print("\n\n-- Analytics --")
        os.system(f"curl.exe -i http://127.0.0.1:8000/api/v1/analytics/evaluations -H \"Authorization: Bearer {token}\"")
