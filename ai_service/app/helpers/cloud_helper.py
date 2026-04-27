import os
import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Environment variables (Using your original names)
CLOUD_KEY = os.getenv("CLOUD_KEY")      
CLOUD_URL = os.getenv("AI_CLOUD_URL")   

def cloud_init(data: str) -> dict:
    
    if not CLOUD_KEY or not CLOUD_URL:
        raise ValueError("CLOUD_KEY or AI_CLOUD_URL is not set in environment variables.")

    # Sapling API requires the key and text in the JSON body
    payload = {
        "key": CLOUD_KEY,
        "text": data
    }

    try:
        # Using the json= parameter automatically sets the Content-Type to application/json
        response = requests.post(CLOUD_URL, json=payload)

        if 200 <= response.status_code < 300:
            res = response.json()

            # Sapling returns an overall "score" between 0.0 and 1.0
            score = res.get("score", 0.0)
            
            # Convert the score to a percentage (0 to 100) and round to 2 decimals
            try:
                ai_confidence = round(float(score) * 100, 2)
            except (ValueError, TypeError):
                ai_confidence = 0.0

            verdict = f"The given document is/has AI-generated content. The AI confidence is {ai_confidence}%."
            
            return {
                "ai_confidence": ai_confidence, 
                "verdict": verdict,
                # Optional: Include sentence-level breakdowns provided by Sapling
                "stats": {
                    "sentence_scores": res.get("sentence_scores", []),
                    "tokens": res.get("tokens", [])
                }
            }

        # Handle HTTP errors (Sapling usually returns error details in plain text or JSON)
        error_msg = response.text
        return {"ai_confidence": 0, "verdict": f"HTTP Error {response.status_code}: {error_msg}"}

    except Exception as e:
        print(f"Exception: {e}")
        return {"ai_confidence": 0, "verdict": "Error detecting AI content."}