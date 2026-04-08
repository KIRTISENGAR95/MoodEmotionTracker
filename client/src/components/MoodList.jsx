import { Calendar, MessageSquare, Trash2 } from 'lucide-react';

const MOOD_MAP = {
    'Happy': { emoji: '😊', color: '#fbbf24' },
    'Excited': { emoji: '🤩', color: '#f97316' },
    'Neutral': { emoji: '😐', color: '#94a3b8' },
    'Sad': { emoji: '😢', color: '#3b82f6' },
    'Angry': { emoji: '😠', color: '#ef4444' }
};

const MoodList = ({ moods, onDelete }) => {
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (moods.length === 0) {
        return (
            <div className="card no-data fade-in">
                <div className="no-data-icon">📉</div>
                <h3>No mood entries yet!</h3>
                <p>Start your tracking journey by logging how you feel today.</p>
            </div>
        );
    }

    return (
        <div className="mood-list-container">
            <h2 className="section-title">Your Recent Logs</h2>
            <div className="mood-grid">
                {moods.map((mood) => (
                    <div key={mood.id} className={`mood-item-card fade-in`} style={{ '--mood-color': MOOD_MAP[mood.mood]?.color }}>
                        <div className="mood-item-header">
                            <div className="mood-info">
                                <span className="mood-emoji-large">{MOOD_MAP[mood.mood]?.emoji}</span>
                                <div className="mood-title-group">
                                    <h3>{mood.title}</h3>
                                    <div className="mood-meta">
                                        <Calendar size={12} />
                                        <span>{formatDate(mood.date)}</span>
                                    </div>
                                </div>
                            </div>
                            <button 
                                className="btn-delete-icon" 
                                onClick={() => onDelete(mood.id)}
                                title="Delete Log"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                        
                        {mood.description && (
                            <div className="mood-item-body">
                                <div className="desc-icon"><MessageSquare size={14} /></div>
                                <p className="mood-desc-text">{mood.description}</p>
                            </div>
                        )}
                        
                        <div className="mood-item-footer">
                            <span className={`mood-tag tag-${mood.mood}`}>{mood.mood}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MoodList;
