import { StudyEngine } from './engine.js';
import { gradeTheory } from './api.js';
import { CONFIG } from './config.js';

const engine = new StudyEngine();
const questionCard = document.getElementById('question-card');
const feedbackContainer = document.getElementById('feedback-container');
const submitBtn = document.getElementById('submit-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const batchCounter = document.getElementById('batch-counter');

async function init() {
    await engine.initialize();
    if (engine.currentBatch.length === 0) {
        questionCard.innerHTML = `<h2>All caught up!</h2><p>You've mastered all available questions. Reset your progress to start again.</p>`;
        submitBtn.classList.add('hidden');
        return;
    }
    renderQuestion();
}

function renderQuestion() {
    const question = engine.getCurrentQuestion();
    const batchSize = engine.currentBatch.length;
    const currentNum = engine.currentIndex + 1;

    batchCounter.textContent = `Question ${currentNum} of ${batchSize}`;
    progressBar.style.width = `${(currentNum / batchSize) * 100}%`;

    feedbackContainer.classList.add('hidden');
    feedbackContainer.innerHTML = '';
    submitBtn.classList.remove('hidden');
    nextBtn.classList.add('hidden');

    if (question.type === 'obj') {
        renderOBJ(question);
    } else {
        renderTheory(question);
    }
}

function renderOBJ(q) {
    let html = `<h2>${q.question}</h2><ul class="options-list">`;
    for (const [key, value] of Object.entries(q.options)) {
        html += `
            <li class="option-item">
                <input type="radio" name="option" id="opt-${key}" value="${key}">
                <label for="opt-${key}"><strong>${key}:</strong> ${value}</label>
            </li>
        `;
    }
    html += `</ul>`;
    questionCard.innerHTML = html;
}

function renderTheory(q) {
    let html = `<h2>${q.main_context}</h2>`;
    q.sub_questions.forEach((sub, idx) => {
        html += `
            <div class="sub-question-container">
                <h4>${sub.label}: ${sub.question}</h4>
                <p><small>Marks: ${sub.max_marks}</small></p>
                <textarea id="sub-ans-${idx}" placeholder="Type your answer here..."></textarea>
                <div id="sub-feedback-${idx}" class="sub-feedback"></div>
            </div>
        `;
    });
    questionCard.innerHTML = html;
}

submitBtn.onclick = async () => {
    const question = engine.getCurrentQuestion();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Grading...';

    if (question.type === 'obj') {
        handleOBJSubmission(question);
    } else {
        await handleTheorySubmission(question);
    }

    submitBtn.classList.add('hidden');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Answer';
    nextBtn.classList.remove('hidden');
};

function handleOBJSubmission(q) {
    const selected = document.querySelector('input[name="option"]:checked');
    if (!selected) {
        alert('Please select an option');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Answer';
        return;
    }

    const answer = selected.value;
    const isCorrect = answer === q.correct_option;

    feedbackContainer.className = `feedback-container ${isCorrect ? 'feedback-success' : 'feedback-danger'}`;
    feedbackContainer.innerHTML = `
        <h3>${isCorrect ? 'Correct!' : 'Incorrect'}</h3>
        <p><strong>Correct Answer:</strong> ${q.correct_option}</p>
        <p>${q.explanation}</p>
    `;
    feedbackContainer.classList.remove('hidden');

    if (isCorrect) {
        engine.handlePass(q);
    } else {
        engine.handleFail(q);
    }
}

async function handleTheorySubmission(q) {
    let totalScore = 0;
    let maxPossible = 0;
    const subResults = [];

    for (let i = 0; i < q.sub_questions.length; i++) {
        const sub = q.sub_questions[i];
        const studentAns = document.getElementById(`sub-ans-${i}`).value;
        const feedbackDiv = document.getElementById(`sub-feedback-${i}`);

        feedbackDiv.innerHTML = '<em>Grading...</em>';

        try {
            const result = await gradeTheory(sub.question, studentAns, sub.rubric, sub.max_marks);
            subResults.push(result);
            totalScore += result.score;
            maxPossible += sub.max_marks;

            feedbackDiv.innerHTML = `<p class="${result.score >= (sub.max_marks * 0.5) ? 'text-success' : 'text-danger'}">
                <strong>Score: ${result.score}/${sub.max_marks}</strong><br>
                ${result.feedback}
            </p>`;
        } catch (e) {
            feedbackDiv.innerHTML = `<p class="text-danger">Error grading: ${e.message}</p>`;
        }
    }

    const passRate = totalScore / maxPossible;
    const passed = passRate >= CONFIG.PASS_THRESHOLD;

    feedbackContainer.className = `feedback-container ${passed ? 'feedback-success' : 'feedback-danger'}`;
    feedbackContainer.innerHTML = `
        <h3>${passed ? 'Passed!' : 'Needs More Work'}</h3>
        <p>Total Score: ${totalScore} / ${maxPossible} (${Math.round(passRate * 100)}%)</p>
        <p>${passed ? 'Excellent! You have mastered this question.' : 'This question will be returned to your failed queue for more practice.'}</p>
    `;
    feedbackContainer.classList.remove('hidden');

    if (passed) {
        engine.handlePass(q);
    } else {
        engine.handleFail(q);
    }
}

nextBtn.onclick = () => {
    if (engine.nextQuestion()) {
        renderQuestion();
    } else {
        engine.saveBatchSummary();
        window.location.href = '/summary';
    }
};

document.addEventListener('DOMContentLoaded', init);
