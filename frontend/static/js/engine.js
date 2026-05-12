import { getQueue, saveQueue, initStorage, incrementMastered } from './storage.js';
import { fetchQuestions } from './api.js';
import { CONFIG } from './config.js';

export class StudyEngine {
    constructor() {
        this.currentBatch = [];
        this.currentIndex = 0;
        this.batchResults = { passed: 0, failed: 0 };
        this.mode = localStorage.getItem('study_mode') || 'both';
    }

    async initialize() {
        initStorage();
        let unseen = getQueue('unseen_queue');

        // If unseen is empty, fetch from backend
        if (unseen.length === 0 && parseInt(localStorage.getItem('mastered_count') || '0') === 0) {
            const data = await fetchQuestions();
            unseen = this.flattenQuestions(data);
            saveQueue('unseen_queue', unseen);
        }

        this.createBatch();
    }

    flattenQuestions(data) {
        const obj = (data.obj || []).map(q => ({ ...q, type: 'obj' }));
        const theory = (data.theory || []).map(q => ({ ...q, type: 'theory' }));

        if (this.mode === 'obj') return obj;
        if (this.mode === 'theory') return theory;
        return [...obj, ...theory].sort(() => Math.random() - 0.5);
    }

    createBatch() {
        const failed = getQueue('failed_queue');
        const unseen = getQueue('unseen_queue');

        const batch = [];
        // Fill from failed first
        while (batch.length < CONFIG.BATCH_SIZE && failed.length > 0) {
            batch.push(failed.shift());
        }
        // Then from unseen
        while (batch.length < CONFIG.BATCH_SIZE && unseen.length > 0) {
            batch.push(unseen.shift());
        }

        saveQueue('failed_queue', failed);
        saveQueue('unseen_queue', unseen);

        this.currentBatch = batch;
        this.currentIndex = 0;
        this.batchResults = { passed: 0, failed: 0 };
    }

    getCurrentQuestion() {
        return this.currentBatch[this.currentIndex];
    }

    nextQuestion() {
        this.currentIndex++;
        return this.currentIndex < this.currentBatch.length;
    }

    handlePass(question) {
        this.batchResults.passed++;
        // We increment mastered count in storage
        incrementMastered();
    }

    handleFail(question) {
        this.batchResults.failed++;
        const failed = getQueue('failed_queue');
        // Avoid duplicates in failed queue
        if (!failed.find(q => q.id === question.id)) {
            failed.push(question);
            saveQueue('failed_queue', failed);
        }
    }

    isBatchComplete() {
        return this.currentIndex >= this.currentBatch.length;
    }

    saveBatchSummary() {
        localStorage.setItem('last_batch_results', JSON.stringify(this.batchResults));
    }
}
