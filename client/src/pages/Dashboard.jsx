import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../api/axios';

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const Dashboard = () => {
  const [daily, setDaily] = useState([]);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    completedTasks: 0,
    activeHabits: 0,
    totalHabitCheckins: 0,
    bestCurrentStreak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWeeklyStats = async () => {
      try {
        setLoading(true);
        const today = getTodayString();
        const res = await api.get(`/stats/weekly?today=${today}`);
        setDaily(res.data.daily || []);
        setSummary(res.data.summary || {});
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load weekly stats');
      } finally {
        setLoading(false);
      }
    };

    fetchWeeklyStats();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  const taskRate =
    summary.totalTasks > 0
      ? Math.round((summary.completedTasks / summary.totalTasks) * 100)
      : 0;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Weekly Dashboard</h1>
        <p className="page-subtitle">Your tasks and habit check-ins over the last 7 days.</p>
      </div>

      {/* Summary Stat Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Tasks Completed</span>
          <span className="stat-value">
            {summary.completedTasks} / {summary.totalTasks}
          </span>
          <span className="stat-hint">{taskRate}% completion rate</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Habit Check-ins</span>
          <span className="stat-value">{summary.totalHabitCheckins}</span>
          <span className="stat-hint">Across the past 7 days</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Habits</span>
          <span className="stat-value">{summary.activeHabits}</span>
          <span className="stat-hint">Currently tracked</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Best Current Streak</span>
          <span className="stat-value">
            {summary.bestCurrentStreak} {summary.bestCurrentStreak === 1 ? 'day' : 'days'}
          </span>
          <span className="stat-hint">Longest active run</span>
        </div>
      </section>

      {/* Weekly Activity Chart */}
      <section className="card chart-card">
        <h3>7-Day Activity</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={daily} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="dayName" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '0.85rem' }} />
              <Bar
                dataKey="tasksCompleted"
                name="Tasks Completed"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="habitsCompleted"
                name="Habits Checked"
                fill="#0f766e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Daily Breakdown Table */}
      <section className="card">
        <h3>Daily Breakdown</h3>
        <div className="table-scroll">
          <table className="stats-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Date</th>
                <th>Tasks Done</th>
                <th>Habits Checked</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((row) => (
                <tr key={row.date}>
                  <td>{row.dayName}</td>
                  <td>{row.date}</td>
                  <td>
                    {row.tasksCompleted} / {row.tasksTotal}
                  </td>
                  <td>{row.habitsCompleted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
