export const initStorage = () => {
    if (!localStorage.getItem('unseen_queue')) {
        localStorage.setItem('unseen_queue', JSON.stringify([]));
    }
    if (!localStorage.getItem('failed_queue')) {
        localStorage.setItem('failed_queue', JSON.stringify([]));
    }
    if (!localStorage.getItem('mastered_count')) {
        localStorage.setItem('mastered_count', '0');
    }
};

export const getQueue = (name) => {
    return JSON.parse(localStorage.getItem(name) || '[]');
};

export const saveQueue = (name, data) => {
    localStorage.setItem(name, JSON.stringify(data));
};

export const getStats = () => {
    return {
        mastered: parseInt(localStorage.getItem('mastered_count') || '0'),
        unseen: getQueue('unseen_queue').length,
        failed: getQueue('failed_queue').length
    };
};

export const incrementMastered = () => {
    const current = parseInt(localStorage.getItem('mastered_count') || '0');
    localStorage.setItem('mastered_count', (current + 1).toString());
};

export const resetStorage = () => {
    localStorage.clear();
    initStorage();
};
