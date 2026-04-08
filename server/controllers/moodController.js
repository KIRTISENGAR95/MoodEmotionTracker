const Mood = require('../models/Mood');
const mongoose = require('mongoose');

// Helper to check DB connection
const checkDBConnection = (res) => {
    if (mongoose.connection.readyState !== 1) {
        res.status(503).json({ message: 'Database connection is not established. Please check if MongoDB is running.' });
        return false;
    }
    return true;
};

// @desc    Get all mood entries or filter by date
// @route   GET /api/moods
// @access  Public
const getMoods = async (req, res) => {
    if (!checkDBConnection(res)) return;
    try {
        const { date } = req.query;
        let query = {};

        if (date) {
            // Create a range for the specific date (start of day to end of day)
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            
            query.date = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const moods = await Mood.find(query).sort({ date: -1 });
        res.status(200).json(moods);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new mood entry
// @route   POST /api/moods
// @access  Public
const createMood = async (req, res) => {
    if (!checkDBConnection(res)) return;
    try {
        const { title, description, mood, date } = req.body;

        if (!title || !mood || !date) {
            return res.status(400).json({ message: 'Please provide title, mood, and date' });
        }

        const newMood = await Mood.create({
            title,
            description,
            mood,
            date: new Date(date)
        });

        res.status(201).json(newMood);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a mood entry
// @route   DELETE /api/moods/:id
// @access  Public
const deleteMood = async (req, res) => {
    if (!checkDBConnection(res)) return;
    try {
        const mood = await Mood.findById(req.params.id);

        if (!mood) {
            return res.status(404).json({ message: 'Mood entry not found' });
        }

        await mood.deleteOne();
        res.status(200).json({ id: req.params.id, message: 'Mood entry deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMoods,
    createMood,
    deleteMood
};
