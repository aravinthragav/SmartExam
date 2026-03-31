import asyncio
from services.ai_service import index_study_material

async def run():
    text = "Chapter 1: The Galaxy. Lesson 1: Stars. They are hot." * 100
    print(f"Text length: {len(text)}")
    result = await index_study_material(text)
    print("Result:", result)

if __name__ == "__main__":
    asyncio.run(run())
