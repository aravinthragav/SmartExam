import asyncio
from services.ai_service import generate_question_paper
from config import get_settings

async def test_gen():
    settings = get_settings()
    print("Provider:", settings.ai_provider)
    text = "Chapter 1: The Galaxy. Lesson 1: Stars. They are hot. Lesson 2: Gravity pulls things down. " * 80
    print("Text length:", len(text))
    result = await generate_question_paper(
        subject="Physics",
        class_name="Grade 10",
        selected_topics=["Stars", "Gravity"],
        total_marks=35,
        duration_min=60,
        material_text=text
    )
    print("Result Error Status:", "error" in result)

if __name__ == "__main__":
    asyncio.run(test_gen())
