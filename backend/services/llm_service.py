import requests
import json
from flask import current_app

def grade_theory_answer(sub_question, student_answer, rubric, max_marks):
    api_key = current_app.config['OPENROUTER_API_KEY']

    # If API key is not set or is placeholder, return a mock response for testing
    if not api_key or api_key == "your_api_key_here":
        return {
            "score": max_marks,
            "feedback": "MOCK FEEDBACK: Great job! (No API key provided)"
        }

    prompt = f"""You are a strict WAEC Examiner. Grade ONLY this specific sub-question: '{sub_question}'.
The student answered: '{student_answer}'.
The rubric is: '{rubric}'.
The maximum mark is {max_marks}.

Return a JSON with 'score' (number) and 'feedback' (1 short sentence)."""

    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            data=json.dumps({
                "model": "mistralai/mistral-7b-instruct:free",
                "messages": [
                    {"role": "user", "content": prompt}
                ]
            })
        )

        if response.status_code == 200:
            result = response.json()
            content = result['choices'][0]['message']['content']
            # Attempt to parse JSON from content
            # Sometimes LLMs wrap JSON in code blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()

            return json.loads(content)
        else:
            return {"score": 0, "feedback": f"Error from OpenRouter: {response.text}"}
    except Exception as e:
        return {"score": 0, "feedback": f"Exception during grading: {str(e)}"}
