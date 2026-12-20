const Task = require('../models/Task');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const { calculateStreaks } = require('./habitController');

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getLast7Days = (todayStr) => {
  const [year, month, day] = todayStr.split('-').map(Number);
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const utcDate = new Date(Date.UTC(year, month - 1, day - i));
    const date = utcDate.toISOString().split('T')[0];
    const dayName = utcDate.toLocaleDateString('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    });
    days.push({ date, dayName });
  }

  return days;
};

// GET /api/stats/weekly - Return 7-day task and habit statistics for the logged-in user
const getWeeklyStats = async (req, res) => {
  try {
    const todayStr = req.query.today || formatLocalDate(new Date());
    const last7Days = getLast7Days(todayStr);
    const startDate = last7Days[0].date;
    const endDate = last7Days[last7Days.length - 1].date;

    const [tasks, habits, logs] = await Promise.all([
      Task.find({
        user: req.user._id,
        date: { $gte: startDate, $lte: endDate },
      }),
      Habit.find({ user: req.user._id, archived: false }),
      HabitLog.find({ user: req.user._id, completed: true }),
    ]);

    const daily = last7Days.map(({ date, dayName }) => {
      const dayTasks = tasks.filter((t) => t.date === date);
      const tasksCompleted = dayTasks.filter((t) => t.completed).length;
      const habitsCompleted = logs.filter((l) => l.date === date).length;

      return {
        date,
        dayName,
        tasksTotal: dayTasks.length,
        tasksCompleted,
        habitsCompleted,
      };
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const totalHabitCheckins = daily.reduce((sum, d) => sum + d.habitsCompleted, 0);

    let bestCurrentStreak = 0;
    for (const habit of habits) {
      const habitDates = logs
        .filter((l) => l.habit.toString() === habit._id.toString())
        .map((l) => l.date);
      const { currentStreak } = calculateStreaks(habitDates, todayStr);
      if (currentStreak > bestCurrentStreak) {
        bestCurrentStreak = currentStreak;
      }
    }

    res.status(200).json({
      daily,
      summary: {
        totalTasks,
        completedTasks,
        activeHabits: habits.length,
        totalHabitCheckins,
        bestCurrentStreak,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getWeeklyStats };
