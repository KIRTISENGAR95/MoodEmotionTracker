import { getCurrentUser } from './auth';

const getStorageKey = () => {
    const user = getCurrentUser();
    return user ? `moods_${user.id}` : null;
};

const getFromStorage = () => {
    const key = getStorageKey();
    if (!key) return [];
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
};

const saveToStorage = (data) => {
    const key = getStorageKey();
    if (key) localStorage.setItem(key, JSON.stringify(data));
};

export const getMoods = async (filters = {}) => {
    const { date, search, mood } = filters;
    let moods = getFromStorage();

    if (date) {
        moods = moods.filter(m => m.date === date);
    }
    
    if (search) {
        moods = moods.filter(m => 
            m.title.toLowerCase().includes(search.toLowerCase()) || 
            m.description.toLowerCase().includes(search.toLowerCase())
        );
    }

    if (mood) {
        moods = moods.filter(m => m.mood === mood);
    }

    // Return sorted by date (newest first)
    return moods.sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const createMood = async (moodData) => {
    const moods = getFromStorage();
    const newMood = {
        ...moodData,
        id: Date.now().toString(),
        userId: getCurrentUser()?.id
    };
    const updatedMoods = [newMood, ...moods];
    saveToStorage(updatedMoods);
    return newMood;
};

export const deleteMood = async (id) => {
    const moods = getFromStorage();
    const updatedMoods = moods.filter(m => m.id !== id);
    saveToStorage(updatedMoods);
    return { id, message: 'Mood entry deleted' };
};

export const exportToCSV = () => {
    const moods = getFromStorage();
    if (moods.length === 0) return;

    const headers = ['Date', 'Title', 'Mood', 'Description'];
    const csvRows = [
        headers.join(','),
        ...moods.map(m => [
            m.date,
            `"${m.title.replace(/"/g, '""')}"`,
            m.mood,
            `"${(m.description || '').replace(/"/g, '""')}"`
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvRows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `MoodLens_Data_${new Date().toLocaleDateString()}.csv`);
    a.click();
};

export const getMoodAnalytics = (moods) => {
    if (moods.length === 0) return null;

    // Frequencies
    const frequencies = moods.reduce((acc, m) => {
        acc[m.mood] = (acc[m.mood] || 0) + 1;
        return acc;
    }, {});

    const mostFrequent = Object.entries(frequencies).sort((a, b) => b[1] - a[1])[0][0];

    // Percentages
    const percentages = Object.entries(frequencies).map(([mood, count]) => ({
        mood,
        percentage: ((count / moods.length) * 100).toFixed(1)
    }));

    // Streak
    const sortedDates = [...new Set(moods.map(m => m.date))].sort((a, b) => new Date(b) - new Date(a));
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    // Simple streak: consecutive days with entries
    let current = new Date(today);
    for (let i = 0; i < sortedDates.length; i++) {
        const entryDate = new Date(sortedDates[i]);
        const diff = Math.floor((current - entryDate) / (1000 * 60 * 60 * 24));
        
        if (diff <= 1) {
            streak++;
            current = entryDate;
        } else {
            break;
        }
    }

    return { mostFrequent, percentages, streak, totalLogs: moods.length };
};
