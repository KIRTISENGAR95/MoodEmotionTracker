import React, { useState } from 'react';
import FaceEmotionDetector from './FaceEmotionDetector';

const MOODS = [
    { label: 'Happy', emoji: '😊', color: '#fbbf24' },
    { label: 'Excited', emoji: '🤩', color: '#f97316' },
    { label: 'Neutral', emoji: '😐', color: '#94a3b8' },
    { label: 'Sad', emoji: '😢', color: '#3b82f6' },
    { label: 'Angry', emoji: '😠', color: '#ef4444' }
];

const MoodForm = ({ onMoodAdded }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        mood: 'Neutral',
        date: new Date().toISOString().split('T')[0]
    });
    const [error, setError] = useState('');
    const [showDetector, setShowDetector] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (e.target.name === 'title' && e.target.value) setError('');
    };

    const handleMoodSelect = (moodLabel) => {
        setFormData({ ...formData, mood: moodLabel });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim()) {
            setError('Title is required!');
            return;
        }

        try {
            await onMoodAdded(formData);
            setFormData({
                title: '',
                description: '',
                mood: 'Neutral',
                date: new Date().toISOString().split('T')[0]
            });
            setError('');
        } catch (err) {
            setError('Something went wrong. Please try again.');
        }
    };

    const handleSelectMoodFromDetector = (mood) => {
        setFormData((prev) => ({ ...prev, mood }));
        setShowDetector(false);
    };

    const handleUseDetectedEmotion = async (mood) => {
        const autoEntry = {
            title: 'Detected mood',
            description: '',
            mood,
            date: new Date().toISOString().split('T')[0]
        };
        await onMoodAdded(autoEntry);
        setShowDetector(false);
    };

    return (
        <div className="card form-card">
            <h2>How are you feeling?</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <button type="button" className="btn btn-gradient" onClick={() => setShowDetector(true)}>
                        Detect Mood from Face
                    </button>
                </div>
                <div className="form-group">
                    <label>What's on your mind?</label>
                    <input
                        type="text"
                        name="title"
                        className={error ? 'input-error' : ''}
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Give your mood a title..."
                    />
                    {error && <span className="error-text">{error}</span>}
                </div>

                <div className="form-group">
                    <label>Mood Selection</label>
                    <div className="emoji-grid">
                        {MOODS.map((m) => (
                            <button
                                key={m.label}
                                type="button"
                                className={`emoji-btn ${formData.mood === m.label ? 'active' : ''}`}
                                onClick={() => handleMoodSelect(m.label)}
                                title={m.label}
                                style={{ '--mood-color': m.color }}
                            >
                                <span className="emoji">{m.emoji}</span>
                                <span className="emoji-label">{m.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label>Details (Optional)</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Tell me more about it..."
                        rows="3"
                    ></textarea>
                </div>

                <div className="form-group">
                    <label>Date</label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-gradient">
                    Log Mood Entry
                </button>
            </form>
            {showDetector && (
                <FaceEmotionDetector
                    onClose={() => setShowDetector(false)}
                    onSelectMood={handleSelectMoodFromDetector}
                    onUseDetected={handleUseDetectedEmotion}
                />
            )}
        </div>
    );
};

export default MoodForm;
