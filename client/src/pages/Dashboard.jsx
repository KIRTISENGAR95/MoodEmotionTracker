import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MoodForm from '../components/MoodForm';
import MoodList from '../components/MoodList';
import MoodChart from '../components/MoodChart';
import { getMoods, createMood, deleteMood, getMoodAnalytics, exportToCSV } from '../services/api';
import { getCurrentUser, logout } from '../services/auth';
import { 
    LogOut, User, Search, Filter, Calendar, 
    Download, Moon, Sun, TrendingUp, BarChart2,
    PieChart as PieChartIcon, Smile
} from 'lucide-react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
    const [moods, setMoods] = useState([]);
    const [filteredMoods, setFilteredMoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ date: '', search: '', mood: '' });
    const [analytics, setAnalytics] = useState(null);
    const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('moodlens_theme') === 'dark');
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });
    
    const navigate = useNavigate();
    const user = getCurrentUser();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchMoods();
        document.documentElement.classList.toggle('dark-mode', isDarkMode);
        localStorage.setItem('moodlens_theme', isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    useEffect(() => {
        applyFilters();
    }, [filters, moods]);

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
    };

    const fetchMoods = async () => {
        try {
            setLoading(true);
            const data = await getMoods();
            setMoods(data);
            setAnalytics(getMoodAnalytics(data));
        } catch (err) {
            console.error('Failed to fetch moods', err);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let result = [...moods];
        if (filters.date) result = result.filter(m => m.date === filters.date);
        if (filters.mood) result = result.filter(m => m.mood === filters.mood);
        if (filters.search) {
            const term = filters.search.toLowerCase();
            result = result.filter(m => 
                m.title.toLowerCase().includes(term) || 
                (m.description && m.description.toLowerCase().includes(term))
            );
        }
        setFilteredMoods(result);
    };

    const handleAddMood = async (moodData) => {
        const newMood = await createMood(moodData);
        const updatedMoods = [newMood, ...moods];
        setMoods(updatedMoods);
        setAnalytics(getMoodAnalytics(updatedMoods));
        showNotification('Mood logged! ' + (moodData.mood === 'Sad' ? 'Take a break, you deserve it ❤️' : 'Keep smiling 😊'));
    };

    const handleDeleteMood = async (id) => {
        if (window.confirm('Delete this entry?')) {
            await deleteMood(id);
            const updatedMoods = moods.filter(m => m.id !== id);
            setMoods(updatedMoods);
            setAnalytics(getMoodAnalytics(updatedMoods));
            showNotification('Entry removed', 'error');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getPieData = () => {
        if (!analytics) return null;
        const moodColors = {
            'Happy': '#fbbf24', 'Excited': '#f97316', 'Neutral': '#94a3b8', 
            'Sad': '#3b82f6', 'Angry': '#ef4444'
        };
        return {
            labels: analytics.percentages.map(p => p.mood),
            datasets: [{
                data: analytics.percentages.map(p => p.percentage),
                backgroundColor: analytics.percentages.map(p => moodColors[p.mood]),
                borderWidth: 0
            }]
        };
    };

    return (
        <div className={`dashboard-layout ${isDarkMode ? 'dark' : ''}`}>
            {notification.show && (
                <div className={`notification ${notification.type} slide-in`}>
                    {notification.message}
                </div>
            )}

            <aside className="sidebar glass">
                <div className="sidebar-brand">
                    <div className="logo-icon">M</div>
                    <h2>MoodLens</h2>
                </div>
                
                <nav className="sidebar-nav">
                    <div className="nav-item active"><TrendingUp size={20}/> Dashboard</div>
                    <div className="nav-item" onClick={exportToCSV}><Download size={20}/> Export Data</div>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar"><User size={20}/></div>
                        <div className="user-details">
                            <span className="user-name">{user?.name}</span>
                            <span className="user-email">{user?.email}</span>
                        </div>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>
                        <LogOut size={18}/> Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="content-header">
                    <div className="header-search">
                        <Search size={18} />
                        <input 
                            type="text" 
                            placeholder="Search your logs..." 
                            value={filters.search}
                            onChange={(e) => setFilters({...filters, search: e.target.value})}
                        />
                    </div>
                    <div className="header-actions">
                        <button className="btn-icon" onClick={() => setIsDarkMode(!isDarkMode)}>
                            {isDarkMode ? <Sun size={20}/> : <Moon size={20}/>}
                        </button>
                    </div>
                </header>

                <div className="dashboard-scroll">
                    <div className="analytics-grid">
                        <div className="stat-card glass slide-in" style={{"--delay": "0.1s"}}>
                            <div className="stat-icon streak"><TrendingUp size={24}/></div>
                            <div className="stat-content">
                                <h3>{analytics?.streak || 0} Days</h3>
                                <p>Current Streak</p>
                            </div>
                        </div>
                        <div className="stat-card glass slide-in" style={{"--delay": "0.2s"}}>
                            <div className="stat-icon frequent"><Smile size={24}/></div>
                            <div className="stat-content">
                                <h3>{analytics?.mostFrequent || 'N/A'}</h3>
                                <p>Top Mood</p>
                            </div>
                        </div>
                        <div className="stat-card glass slide-in" style={{"--delay": "0.3s"}}>
                            <div className="stat-icon logs"><BarChart2 size={24}/></div>
                            <div className="stat-content">
                                <h3>{analytics?.totalLogs || 0}</h3>
                                <p>Total Logs</p>
                            </div>
                        </div>
                    </div>

                    <div className="visuals-grid">
                        <div className="chart-main glass">
                            <MoodChart moods={moods} />
                        </div>
                        <div className="chart-side glass">
                            <h3>Distribution</h3>
                            {analytics ? (
                                <div className="pie-container">
                                    <Pie data={getPieData()} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
                                </div>
                            ) : (
                                <div className="no-data-pie">No data yet</div>
                            )}
                        </div>
                    </div>

                    <div className="content-grid">
                        <div className="form-section">
                            <MoodForm onMoodAdded={handleAddMood} />
                        </div>
                        <div className="list-section">
                            <div className="list-filters glass">
                                <div className="filter-group">
                                    <Calendar size={16}/>
                                    <input type="date" value={filters.date} onChange={(e) => setFilters({...filters, date: e.target.value})}/>
                                </div>
                                <div className="filter-group">
                                    <Filter size={16}/>
                                    <select value={filters.mood} onChange={(e) => setFilters({...filters, mood: e.target.value})}>
                                        <option value="">All Moods</option>
                                        <option value="Happy">Happy</option>
                                        <option value="Excited">Excited</option>
                                        <option value="Neutral">Neutral</option>
                                        <option value="Sad">Sad</option>
                                        <option value="Angry">Angry</option>
                                    </select>
                                </div>
                                {(filters.date || filters.mood || filters.search) && (
                                    <button className="btn-clear-text" onClick={() => setFilters({date:'', mood:'', search:''})}>Clear</button>
                                )}
                            </div>
                            <MoodList moods={filteredMoods} onDelete={handleDeleteMood} />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
