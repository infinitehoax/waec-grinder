# Teacher's Guide: Formatting WAEC Questions

To ensure the WAEC Grinder works correctly, please follow this JSON format in `backend/data/waec_questions.json`.

## JSON Structure

```json
{
  "subject": "Biology",
  "obj": [
    {
      "id": "obj_001",
      "question": "Which of the following cellular organelles is the site of energy production?",
      "options": {
        "A": "Nucleus",
        "B": "Mitochondrion",
        "C": "Ribosome",
        "D": "Golgi body"
      },
      "correct_option": "B",
      "explanation": "The mitochondrion is known as the powerhouse of the cell."
    }
  ],
  "theory": [
    {
      "id": "th_001",
      "main_context": "Question 1: Plant and Animal Cells (Total: 10 Marks)",
      "sub_questions": [
        {
          "sub_id": "th_001_a_i",
          "label": "1(a)(i)",
          "question": "What is an organelle?",
          "rubric": "A specialized subunit/structure within a cell that performs a specific function. Award 2 marks for a complete definition.",
          "max_marks": 2
        },
        {
          "sub_id": "th_001_a_ii",
          "label": "1(a)(ii)",
          "question": "Name two organelles found in a plant cell but not in an animal cell.",
          "rubric": "Chloroplast, Cell wall, Large central vacuole. Award 1 mark for each correct up to a maximum of 2 marks.",
          "max_marks": 2
        }
      ]
    }
  ]
}
```

## Key Guidelines

1.  **Unique IDs**: Ensure every question and sub-question has a unique `id` and `sub_id`.
2.  **OBJ Options**: Always provide four options (A, B, C, D).
3.  **Theory Rubrics**: Be as specific as possible in the `rubric` field. The AI uses this text to grade the student.
4.  **Max Marks**: Specify the `max_marks` for each sub-question so the AI knows the scale.
