"""AI service — Gemini / Ollama integration via curl.exe."""

import asyncio
import json
import subprocess
import tempfile
import os
from config import get_settings
from typing import List, Dict

settings = get_settings()

async def _curl_post(url: str, payload: dict, headers: dict = None, timeout: int = 120) -> str:
    """Execute an HTTP POST via curl.exe (Python httpx hangs on this system)."""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False, encoding='utf-8') as f:
        json.dump(payload, f)
        temp_path = f.name
    
    cmd = [
        "curl.exe", "-s", "--max-time", str(timeout),
        "-X", "POST", url,
        "-H", "Content-Type: application/json",
        "-d", f"@{temp_path}"
    ]
    if headers:
        for k, v in headers.items():
            cmd.extend(["-H", f"{k}: {v}"])
    
    try:
        result = await asyncio.to_thread(
            subprocess.run, cmd,
            capture_output=True, text=True, timeout=timeout + 10
        )
        return result.stdout
    finally:
        try:
            os.unlink(temp_path)
        except:
            pass

async def call_ai(prompt: str) -> str:
    """
    Unified AI call helper supporting Gemini and Ollama Cloud.
    Uses curl.exe for HTTP transport since Python HTTP libs hang.
    """
    if settings.ai_provider == "ollama":
        if not settings.ollama_api_key:
            return "ERROR: OLLAMA_API_KEY NOT FOUND"
        
        payload = {
            "model": settings.ollama_model,
            "messages": [{"role": "user", "content": prompt}],
            "stream": False
        }
        
        try:
            url = f"{settings.ollama_base_url}/chat"
            raw = await _curl_post(url, payload, {"Authorization": f"Bearer {settings.ollama_api_key}"})
            if raw is None:
                raise ValueError("HTTP subprocess returned None")
            if not raw.strip():
                raise ValueError("Empty HTTP response (Possible timeout or connection error)")
            
            print(f"📡 Raw Ollama Response: {raw[:500]}")
            data = json.loads(raw)
            return data.get("message", {}).get("content", "ERROR: EMPTY RESPONSE")
        except Exception as e:
            print(f"❌ Ollama Connection Error: {e}")
            return f"ERROR: OLLAMA CONNECTION FAILED ({str(e)})"
    
    # Default: Gemini via REST API
    if not settings.gemini_api_key:
        return "ERROR: GEMINI_API_KEY NOT FOUND"
    
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={settings.gemini_api_key}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}]
        }
        raw = await _curl_post(url, payload, timeout=120)
        data = json.loads(raw)
        
        # Extract text from Gemini response
        candidates = data.get("candidates", [])
        if candidates:
            parts = candidates[0].get("content", {}).get("parts", [])
            if parts:
                return parts[0].get("text", "ERROR: EMPTY RESPONSE")
        
        print(f"❌ Gemini unexpected response: {raw[:500]}")
        return "ERROR: GEMINI EMPTY RESPONSE"
    except Exception as e:
        print(f"❌ Gemini Error: {e}")
        return f"ERROR: GEMINI API FAILED ({str(e)})"

async def index_study_material(text: str) -> List[Dict]:
    """
    Analyzes study material to identify logical headers (Chapters, Lessons, Topics).
    """
    # Quick check for API readiness
    is_ready = (settings.ai_provider == "gemini" and settings.gemini_api_key) or \
               (settings.ai_provider == "ollama" and settings.ollama_api_key)
               
    if not is_ready:
        print(f"⚠️ Fallback: {settings.ai_provider.upper()} API Key not found. Returning mock index.")
        return [
            {
                "chapter": "Chapter 1: The Galaxy",
                "lessons": [
                    {
                        "lesson": "Lesson 1: Solar System",
                        "topics": ["Sun", "Planets", "Asteroids"]
                    },
                    {
                        "lesson": "Lesson 2: Stars",
                        "topics": ["Nebula", "Supernova", "Black Holes"]
                    }
                ]
            }
        ]
    
    prompt = f"""
    Analyze the following study material and extract a structured list of Chapters, Lessons, and Topics.
    
    Material:
    {text[:5000]} # Limit text to fit Ollama context window
    
    Output the result in strict JSON format:
    [
        {{
            "chapter": "Chapter Name",
            "lessons": [
                {{
                    "lesson": "Lesson Name",
                    "topics": ["Topic 1", "Topic 2"]
                }}
            ]
        }}
    ]
    """
    
    response_text = await call_ai(prompt)
    print(f"🔍 AI Response length: {len(response_text)}")
    print(f"🔍 AI Response preview: {response_text[:300]}")
    
    if response_text.startswith("ERROR"):
        print(f"❌ AI returned error: {response_text}")
        return []
        
    try:
        # Extract JSON from potential markdown code blocks
        clean_text = response_text.strip()
        if clean_text.startswith("```json"):
            clean_text = clean_text[7:]
        if clean_text.startswith("```"):
            clean_text = clean_text[3:]
        if clean_text.endswith("```"):
            clean_text = clean_text[:-3]
        clean_text = clean_text.strip()
        print(f"🔍 Clean text preview: {clean_text[:300]}")
        result = json.loads(clean_text)
        print(f"✅ Parsed {len(result)} chapters from AI response")
        return result
    except Exception as e:
        print(f"Error parsing AI response: {e}")
        return []

async def generate_question_paper(
    subject: str,
    class_name: str,
    selected_topics: List[str],
    total_marks: int,
    duration_min: int,
    difficulty: str = "Medium",
    school_name: str = "Standard School",
    material_text: str = ""
) -> Dict:
    """
    Generate a CBSE question paper based on Bloom's Taxonomy.
    Fixed 3-section format: 5×1m + 5×3m + 3×5m = 35 marks.
    """
    # Check for API readiness
    is_ready = (settings.ai_provider == "gemini" and settings.gemini_api_key) or \
               (settings.ai_provider == "ollama" and settings.ollama_api_key)
               
    if not is_ready:
        print(f"⚠️ Fallback: {settings.ai_provider.upper()} API Key not found. Returning mock paper.")
        topic_label = selected_topics[0] if selected_topics else "the topic"
        return {
            "exam_identity": {
                "school": school_name,
                "subject": subject,
                "grade": class_name
            },
            "constraints": {
                "total_marks": 100,
                "duration": duration_min
            },
            "sections": [
                {
                    "name": "Section A (1 mark each)",
                    "marks_each": 1,
                    "bloom_level": "Remembering & Understanding",
                    "questions": [
                        { "number": i+1, "text": f"Sample remembering question {i+1} about {topic_label}.", "answer": f"Answer {i+1}", "marks": 1 }
                        for i in range(5)
                    ]
                },
                {
                    "name": "Section B (3 marks each)",
                    "marks_each": 3,
                    "bloom_level": "Applying & Analyzing",
                    "questions": [
                        { "number": i+1, "text": f"Sample application question {i+1} about {topic_label}.", "answer": f"Detailed answer {i+1}", "marks": 3 }
                        for i in range(5)
                    ]
                },
                {
                    "name": "Section C (5 marks each)",
                    "marks_each": 5,
                    "bloom_level": "Evaluating & Creating",
                    "questions": [
                        { "number": i+1, "text": f"Sample evaluation question {i+1} about {topic_label}.", "answer": f"Comprehensive answer {i+1}", "marks": 5 }
                        for i in range(3)
                    ]
                }
            ],
            "answer_key": [
                { "question": f"A{i+1}", "correct_answer": f"Answer {i+1}" } for i in range(5)
            ] + [
                { "question": f"B{i+1}", "correct_answer": f"Detailed answer {i+1}" } for i in range(5)
            ] + [
                { "question": f"C{i+1}", "correct_answer": f"Comprehensive answer {i+1}" } for i in range(3)
            ]
        }
    
    # Clip material text to avoid exceeding token limits (Ollama cloud has stricter context limits for prompts)
    max_length = 3000 if settings.ai_provider == "ollama" else 40000
    context_material = material_text[:max_length] if material_text else ""
    
    # If no material provided, return error
    if not context_material.strip():
        return {"error": "ERROR: NO MATERIAL PROVIDED"}

    # Dynamic question allocation based on total_marks
    if total_marks < 5:
        total_marks = 5

    sec_c_count = int((total_marks * 0.40) // 5)
    sec_b_count = int((total_marks * 0.40) // 3)
    sec_a_count = total_marks - (sec_c_count * 5) - (sec_b_count * 3)

    if sec_a_count < 0:
        sec_a_count = total_marks
        sec_c_count = 0
        sec_b_count = 0
    
    prompt = f"""
You are an expert Academic Question Paper Generator specializing in Bloom's Taxonomy and CBSE standards.

### CRITICAL RULES:
1. **STRICT SOURCE ADHERENCE**: Use ONLY the provided SOURCE MATERIAL for questions and answers. Do NOT include outside information or generic knowledge.
2. **BLOOM'S TAXONOMY**: Questions MUST be rigorously categorized into cognitive levels as defined below.
3. **NO GENERIC CONTENT OR PLACEHOLDERS**: Do not use "Sample", "Example", or "Placeholder" questions. Every question must be highly specific to the provided material.
4. **JSON FORMAT**: Return ONLY a valid JSON object matching the provided schema. No additional text or explanation.

### BLOOM'S TAXONOMY LEVELS:
- **Remembering & Understanding (Section A)**: Focus on recall of facts, definitions, and basic conceptual understanding from the text.
- **Applying & Analyzing (Section B)**: Focus on using information in new contexts, identifying patterns, and analyzing relationships between concepts mentioned in the text.
- **Evaluating & Creating (Section C)**: Focus on critical appraisal, justifying viewpoints, or synthesizing information to form new conclusions based on the text.

### SOURCE MATERIAL:
\"\"\"
{context_material}
\"\"\"

### EXAM SPECIFICATIONS:
- **School**: {school_name}
- **Subject**: {subject}
- **Grade**: {class_name}
- **Duration**: {duration_min} minutes
- **Topics to Focus**: {', '.join(selected_topics)}

### QUESTION STRUCTURE:
1. **SECTION A (1 mark each - {sec_a_count} Questions)**:
   - Focus: Remembering & Understanding.
2. **SECTION B (3 marks each - {sec_b_count} Questions)**:
   - Focus: Applying & Analyzing.
3. **SECTION C (5 marks each - {sec_c_count} Questions)**:
   - Focus: Evaluating & Creating.

### OUTPUT JSON FORMAT:
{{
    "exam_identity": {{
        "school": "{school_name}",
        "subject": "{subject}",
        "grade": "{class_name}"
    }},
    "constraints": {{
        "total_marks": {total_marks},
        "duration": {duration_min}
    }},
    "sections": [
        {{
            "name": "Section A (1 mark each)",
            "marks_each": 1,
            "bloom_level": "Remembering & Understanding",
            "questions": [
                /* Generate EXACTLY {sec_a_count} question objects here following this format: */
                {{ "number": 1, "text": "...", "answer": "...", "marks": 1 }}
            ]
        }},
        {{
            "name": "Section B (3 marks each)",
            "marks_each": 3,
            "bloom_level": "Applying & Analyzing",
            "questions": [
                /* Generate EXACTLY {sec_b_count} question objects here following this format: */
                {{ "number": 1, "text": "...", "answer": "...", "marks": 3 }}
            ]
        }},
        {{
            "name": "Section C (5 marks each)",
            "marks_each": 5,
            "bloom_level": "Evaluating & Creating",
            "questions": [
                /* Generate EXACTLY {sec_c_count} question objects here following this format: */
                {{ "number": 1, "text": "...", "answer": "...", "marks": 5 }}
            ]
        }}
    ],
    "answer_key": [
        /* Generate answer key objects corresponding to the generated questions */
        {{ "question": "A1", "correct_answer": "..." }},
        {{ "question": "B1", "correct_answer": "..." }}
    ]
}}
"""
    
    response_text = await call_ai(prompt)
    if response_text.startswith("ERROR"):
        return {"error": response_text}
        
    try:
        clean_text = response_text.strip()
        start = clean_text.find('{')
        end = clean_text.rfind('}') + 1
        if start != -1 and end != 0:
            clean_text = clean_text[start:end]
        return json.loads(clean_text)
    except Exception as e:
        print(f"Error generating paper: {e}")
        return {"error": "Failed to generate paper"}

async def evaluate_answer(
    question_text: str,
    model_answer: str,
    student_answer: str,
    max_marks: int,
    subject: str = "General",
    leniency: str = "Standard",
    rubric: str = None
) -> Dict:
    """
    Evaluate student answer using AI with Binary Rubric and Handwriting tolerance.
    """
    prompt = f"""
    Act as an Academic Grading Strategist. Evaluate the student answer based on the Binary Rubric.
    
    Leniency Mode: {leniency} (Strict, Standard, Generous)
    
    Question: {question_text}
    Model Answer: {model_answer}
    Rubric: {rubric or 'Evaluate strictly based on the model answer.'}
    Student Answer: {student_answer}
    Max Marks: {max_marks}
    
    GRADING RULES:
    1. BINARY CHECK: Break the model answer into mandatory components.
    2. POINT ALLOCATION:
       - Full Credit: All binary checks are 'Yes'.
       - Partial Credit: 50% if core concept is present but incomplete.
       - Zero Credit: Irrelevant or incorrect.
    3. HANDWRITING TOLERANCE: Ignore minor spelling if phonetic intent is clear. Mark "Inconclusive" if truly illegible.
    4. FEEDBACK: Generate a "Student-Friendly Note" for deductions.
    
    Output JSON:
    {{
        "score": float,
        "binary_rubric": [
            {{ "check": "Mentioned concept X?", "result": "Yes/No" }}
        ],
        "feedback": "Student-Friendly Note",
        "handwriting_status": "Clear/Illegible",
        "conceptual_highlights": [
            {{ "text": "part of student answer", "concept": "name" }}
        ]
    }}
    """
    
    response_text = await call_ai(prompt)
    if response_text.startswith("ERROR"):
        return {"score": 0, "feedback": response_text}
        
    try:
        clean_text = response_text.strip()
        if clean_text.startswith("```json"):
            clean_text = clean_text[7:-3].strip()
        data = json.loads(clean_text)
        data["max_score"] = max_marks
        if "confidence" not in data:
            data["confidence"] = 0.85 # Default fallback
        if "flagged_for_review" not in data:
            data["flagged_for_review"] = data.get("score", 0) < (max_marks * 0.4)
        return data
    except Exception as e:
        return {
            "score": 0, 
            "max_score": max_marks, 
            "feedback": f"Error in evaluation: {str(e)}",
            "confidence": 0,
            "flagged_for_review": True
        }

async def evaluate_full_exam(
    extracted_text: str,
    answer_key: list,
    total_max_marks: int
):
    """
    Grades an entire extracted student answer sheet against the provided marking scheme list.
    """
    key_str = json.dumps(answer_key, indent=2)
    max_length = 3000 if settings.ai_provider == "ollama" else 40000
    student_text = extracted_text[:max_length]
    
    prompt = f"""
    Act as a rigorous Teacher correcting a final exam paper.
    
    You are given the Student's raw answer sheet (which includes their answers to various questions) and the Official Exam Answer Key/Marking Scheme.
    
    STUDENT ANSWER SHEET:
    "{student_text}"
    
    OFFICIAL EXAM ANSWER KEY (JSON format containing question ID, exact correct answer, and marks):
    {key_str}
    
    YOUR TASK:
    1. Extract all identifiable answers from the student's text.
    2. Grade each answer rigorously against its corresponding Official EXAM answer. 
    3. Determine the final score. Provide constructive feedback ONLY for the wrong answers, creating a specific "Areas to Improve" list based objectively on what concepts the student missed.

    ### OUTPUT STRICTLY AS A RAW JSON OBJECT (No markdown syntax, no backticks, just raw json):
    {{
        "total_score_awarded": float,
        "max_score_possible": {total_max_marks},
        "questions_evaluation": [
            {{
                "question": "A1",
                "student_answer_detected": "...",
                "is_correct": true/false,
                "marks_awarded": float,
                "teacher_note": "Excellent! / Missed the concept of X."
            }}
        ],
        "areas_to_improve": ["bullet point 1", "bullet point 2"]
    }}
    """
    
    response_text = await call_ai(prompt)
    if response_text.startswith("ERROR"):
        return {"error": response_text}
        
    try:
        clean_text = response_text.strip()
        start = clean_text.find('{')
        end = clean_text.rfind('}')
        if start != -1 and end != -1:
            clean_text = clean_text[start:end+1]
            
        data = json.loads(clean_text)
        return data
    except Exception as e:
        return {"error": f"Failed to parse AI Grading Output: {str(e)}"}
