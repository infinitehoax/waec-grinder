from flask import Blueprint, jsonify, request
from backend.services.data_service import load_questions
from backend.services.llm_service import grade_theory_answer

api_bp = Blueprint('api', __name__)

@api_bp.route('/api/questions', methods=['GET'])
def get_questions():
    data = load_questions()
    return jsonify(data)

@api_bp.route('/api/grade', methods=['POST'])
def grade_answer():
    data = request.json
    sub_question = data.get('sub_question')
    student_answer = data.get('student_answer')
    rubric = data.get('rubric')
    max_marks = data.get('max_marks')

    if not all([sub_question, student_answer, rubric, max_marks is not None]):
        return jsonify({"error": "Missing required fields"}), 400

    result = grade_theory_answer(sub_question, student_answer, rubric, max_marks)
    return jsonify(result)
