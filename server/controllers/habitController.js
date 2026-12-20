const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const { isValidObjectId, isValidDateString } = require('../utils/validators');

// Format a Date object as YYYY-MM-DD in local time
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Shift a YYYY-MM-DD string backwards by offsetDays using UTC to avoid DST issues
const shiftDateString = (dateStr, offsetDays) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day - offsetDays));
  return utcDate.toISOString().split('T')[0];
};

// Return exact day difference between two YYYY-MM-DD strings
const diffDays = (earlierStr, laterStr) => {
  const [y1, m1, d1] = earlierStr.split('-').map(Number);
  const [y2, m2, d2] = laterStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
};

// Calculate currentStreak and longestStreak from an array of YYYY-MM-DD strings
const calculateStreaks = (dateStrings, todayStr) => {
  const uniqueDates = [...new Set(dateStrings)].sort();
  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longestStreak = 1;
  let runningStreak = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    if (diffDays(uniqueDates[i - 1], uniqueDates[i]) === 1) {
      runningStreak++;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else {
      runningStreak = 1;
    }
  }

  const dateSet = new Set(uniqueDates);
  const today = todayStr || formatLocalDate(new Date());
  const yesterday = shiftDateString(today, 1);

  let offset = 0;
  if (dateSet.has(today)) {
    offset = 0;
  } else if (dateSet.has(yesterday)) {
    offset = 1;
  } else {
    return { currentStreak: 0, longestStreak };
  }

  let currentStreak = 0;
  while (dateSet.has(shiftDateString(today, offset))) {
    currentStreak++;
    offset++;
  }

  return { currentStreak, longestStreak };
};

// GET /api/habits - Get all habits and their logs + streaks for the current user
const getHabits = async (req, res) => {
  try {
    const today = req.query.today || formatLocalDate(new Date());
    const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: -1 });

    const habitIds = habits.map((h) => h._id);
    const logs = await HabitLog.find({
      habit: { $in: habitIds },
      user: req.user._id,
      completed: true,
    });

    const habitsWithStreaks = habits.map((habit) => {
      const habitDates = logs
        .filter((log) => log.habit.toString() === habit._id.toString())
        .map((log) => log.date);
      const { currentStreak, longestStreak } = calculateStreaks(habitDates, today);
      return {
        ...habit.toObject(),
        currentStreak,
        longestStreak,
      };
    });

    res.status(200).json({ habits: habitsWithStreaks, logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/habits/:id/streak - Get streak details for a single habit
const getHabitStreak = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const today = req.query.today || formatLocalDate(new Date());
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    const logs = await HabitLog.find({
      habit: req.params.id,
      user: req.user._id,
      completed: true,
    });

    const dateStrings = logs.map((log) => log.date);
    const { currentStreak, longestStreak } = calculateStreaks(dateStrings, today);

    res.status(200).json({
      habitId: habit._id,
      currentStreak,
      longestStreak,
      totalCompleted: dateStrings.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/habits - Create a new habit
const createHabit = async (req, res) => {
  try {
    const { name, frequency, targetDays } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Habit name is required' });
    }

    const habit = await Habit.create({
      name: name.trim(),
      frequency: frequency || 'daily',
      targetDays: targetDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      user: req.user._id,
    });

    res.status(201).json({
      ...habit.toObject(),
      currentStreak: 0,
      longestStreak: 0,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/habits/:id - Update habit details or archive status
const updateHabit = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    if (req.body.name !== undefined && !String(req.body.name).trim()) {
      return res.status(400).json({ message: 'Habit name cannot be empty' });
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    res.status(200).json(habit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/habits/:id - Delete a habit and all of its associated logs
const deleteHabit = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    await HabitLog.deleteMany({ habit: req.params.id });

    res.status(200).json({ message: 'Habit and related logs deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/habits/:id/log - Toggle check-off for a specific date
const toggleHabitLog = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const date = req.body.date || formatLocalDate(new Date());
    if (!isValidDateString(date)) {
      return res.status(400).json({ message: 'Valid date (YYYY-MM-DD) is required' });
    }

    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    const existingLog = await HabitLog.findOne({
      habit: req.params.id,
      date,
      user: req.user._id,
    });

    if (existingLog) {
      await HabitLog.findByIdAndDelete(existingLog._id);
      return res.status(200).json({
        message: 'Habit unmarked for date',
        completed: false,
        date,
        habitId: req.params.id,
      });
    }

    const newLog = await HabitLog.create({
      habit: req.params.id,
      date,
      user: req.user._id,
      completed: true,
    });

    return res.status(201).json({
      message: 'Habit marked complete',
      completed: true,
      log: newLog,
      date,
      habitId: req.params.id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getHabits,
  getHabitStreak,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleHabitLog,
  calculateStreaks,
};
