export const fetchQuestions = async () => {
    const response = await fetch('/api/questions');
    if (!response.ok) throw new Error('Failed to fetch questions');
    return await response.json();
};

export const gradeTheory = async (subQuestion, studentAnswer, rubric, maxMarks) => {
    const response = await fetch('/api/grade', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            sub_question: subQuestion,
            student_answer: studentAnswer,
            rubric: rubric,
            max_marks: maxMarks
        })
    });
    if (!response.ok) throw new Error('Failed to grade answer');
    return await response.json();
};
