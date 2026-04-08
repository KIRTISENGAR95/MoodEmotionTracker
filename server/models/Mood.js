const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title']
    },
    description: {
        type: String
    },
    mood: {
        type: String,
        enum: ['Happy', 'Sad', 'Angry', 'Excited', 'Neutral'],
        required: [true, 'Please select a mood']
    },
    date: {
        type: Date,
        required: [true, 'Please add a date']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Mood', moodSchema);
