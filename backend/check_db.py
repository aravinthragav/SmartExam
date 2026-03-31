import asyncio
from database import get_session_factory
from models.user import User
from sqlalchemy import select

async def check_data():
    session_factory = get_session_factory()
    async with session_factory() as db:
        result = await db.execute(select(User))
        users = result.scalars().all()
        print(f"Users in DB: {len(users)}")
        for u in users:
            print(f"- {u.email} ({u.role})")

if __name__ == "__main__":
    asyncio.run(check_data())
