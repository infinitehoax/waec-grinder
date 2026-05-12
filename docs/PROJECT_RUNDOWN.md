# WAEC Grinder - Personal Study Tool

## 📌 Project Overview
The **WAEC Grinder** is a personalized, spaced-repetition study tool designed specifically to help a WAEC student memorize, practice, and master Objective (OBJ) and Theory past questions. The core philosophy is "grinding": forcing the student to answer questions in manageable batches, repeating failed questions until a 100% mastery rate is achieved.

## 🛠️ Tech Stack
- **Backend**: Python (Flask)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
- **Database**: Local JSON file (provided by the teacher) + Browser `localStorage` (for progress tracking)
- **AI Integration**: OpenRouter API (Free Tier Models) for automated Theory grading.

## ⚙️ Core Mechanisms

### 1. The Queue System (Stored in `localStorage`)
When the app initializes, all questions are loaded from the backend into an `unseen_queue` in the browser's `localStorage`.
There is also an initially empty `failed_queue`.

### 2. Batching (Anti-Overwhelm Feature)
To prevent the student from being overwhelmed by 100+ questions at once, the `engine.js` creates "Batches" (e.g., 5 to 10 questions per batch).
- **Batch Assembly Priority**: The system fills a batch *first* by pulling from the `failed_queue`. If there is still room in the batch, it pulls from the `unseen_queue`.
- This guarantees that questions failed in Batch 1 will immediately reappear in Batch 2.

### 3. Study Modes
The user dashboard allows the student to select:
- **OBJ Only**: Grinds multiple-choice questions. Auto-graded locally by JS.
- **Theory Only**: Grinds essay questions. Sent to Python Backend -> OpenRouter AI for grading against a teacher's rubric.
- **Both**: A mixed batch.

### 4. Theory Grading via AI (Per-Unit Scoring)
To completely prevent AI hallucinations and ensure strict, accurate grading, the WAEC Grinder does not grade entire multi-part questions at once. It uses **Per-Unit Scoring**.

1. **Sub-Question Breakdown**: Multi-part questions (e.g., Q1) are broken down into units (1a, 1b-i, 1b-ii) in the JSON file, each with its own max marks and specific rubric.
2. **Individual API Calls**: When the student submits Q1, the frontend isolates the answer for 1(a) and sends it alone to the Python backend/OpenRouter. It repeats this for 1(b)(i), etc.
3. **Frontend Aggregation**: The frontend JavaScript (`engine.js`) waits for all sub-question grades to return. It tallies up the scores (e.g., 1a = 2/2, 1bi = 1/3, 1bii = 2/2 -> Total = 5/7).
4. **Pass/Fail Threshold**: If the aggregated total percentage is below the user-defined mastery threshold (e.g., 70%), the entire main question is pushed to the `failed_queue` for repetition. The student gets specific AI feedback on *exactly* which sub-questions dragged their score down.

### 5. Loop & Mastery
The study session continues batch-by-batch.
Once both `unseen_queue` and `failed_queue` are completely empty, the system displays a "Mastery Achieved!" screen and prompts the user to reset `localStorage` to start the cycle over.

## 👩‍🏫 Instructions for Teachers
Teachers only need to update the `backend/data/waec_questions.json` file.
- For OBJ: Provide the Question, Options A-D, and Correct Option.
- For Theory: Provide the Question and a highly detailed **Rubric/Marking Scheme**. The better the rubric, the more accurately the AI will grade the student.
