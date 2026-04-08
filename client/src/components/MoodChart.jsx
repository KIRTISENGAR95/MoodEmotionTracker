import {
    CategoryScale,
    Chart as ChartJS,
    Filler,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Title,
    Tooltip
} from 'chart.js';
import moment from 'moment';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const moodToValue = {
    'Happy': 5,
    'Excited': 4,
    'Neutral': 3,
    'Sad': 2,
    'Angry': 1
};

const MOOD_COLORS = {
    'Happy': '#fbbf24',
    'Excited': '#f97316',
    'Neutral': '#94a3b8',
    'Sad': '#3b82f6',
    'Angry': '#ef4444'
};

const MoodChart = ({ moods }) => {
    // Sort moods by date for the chart
    const sortedMoods = [...moods].sort((a, b) => new Date(a.date) - new Date(b.date));

    const data = {
        labels: sortedMoods.map(m => moment(m.date).format('MMM DD')),
        datasets: [
            {
                label: 'Mood Level',
                data: sortedMoods.map(m => moodToValue[m.mood]),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: sortedMoods.map(m => MOOD_COLORS[m.mood]),
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8,
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                min: 0.5,
                max: 5.5,
                grid: {
                    display: true,
                    color: '#f1f5f9'
                },
                ticks: {
                    stepSize: 1,
                    font: {
                        weight: 'bold'
                    },
                    callback: function(value) {
                        const labels = {
                            1: '😠',
                            2: '😢',
                            3: '😐',
                            4: '🤩',
                            5: '😊'
                        };
                        return labels[value] || '';
                    }
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: {
                        weight: '600'
                    }
                }
            }
        },
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                displayColors: false,
                callbacks: {
                    label: function(context) {
                        const labels = {
                            1: 'Angry 😠',
                            2: 'Sad 😢',
                            3: 'Neutral 😐',
                            4: 'Excited 🤩',
                            5: 'Happy 😊'
                        };
                        return ` Mood: ${labels[context.raw]}`;
                    }
                }
            }
        }
    };

    if (moods.length < 2) {
        return (
            <div className="no-data-chart" style={{ height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📈</div>
                <h3 style={{ color: '#64748b' }}>Mood Trends</h3>
                <p style={{ color: '#94a3b8' }}>Log at least 2 entries to see your mood trends over time.</p>
            </div>
        );
    }

    return (
        <div style={{ height: '400px' }}>
            <h2 className="section-title">Mood Insights</h2>
            <div style={{ height: '320px' }}>
                <Line data={data} options={options} />
            </div>
        </div>
    );
};

export default MoodChart;
