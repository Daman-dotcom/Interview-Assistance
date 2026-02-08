from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import openai
import os

app = FastAPI()

# ✅ Enable CORS so Chrome extension can call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev; restrict in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔑 Your OpenAI API key
# It's safer to set it as environment variable
openai.api_key = os.getenv("OPENAI_API_KEY", "YOUR_OPENAI_API_KEY_HERE")

@app.get("/")
async def root():
    return {"message": "AI Interview Assistant Backend is running."}

@app.post("/generate")
async def generate(req: Request):
    """
    Receives JSON: { "question": "..." }
    Returns JSON: { "answer": "..." }
    """
    try:
        data = await req.json()
        question = data.get("question", "").strip()
        if not question:
            return JSONResponse({"answer": "❗ No question provided."})

        # Create prompt for OpenAI
        prompt = f"You are an AI interview candidate. The interviewer asks: '{question}'. Generate a answer professionally and concisely in 3-5 sentences. Use the STAR method for behavioral questions when appropriate. Keep answer length between ~80-180 words. If the question requires code, provide a short code snippet. If the question is unclear, ask for clarification."

        # Call OpenAI Chat API
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=300
        )

        answer = response.choices[0].message.content.strip()
        return {"answer": answer}

    except Exception as e:
        return JSONResponse({"answer": f"⚠️ Error: {str(e)}"})
