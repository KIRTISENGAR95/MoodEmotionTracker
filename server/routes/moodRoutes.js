const express = require('express');
const router = express.Router();
const {
    getMoods,
    createMood,
    deleteMood
} = require('../controllers/moodController');

router.route('/')
    .get(getMoods)
    .post(createMood);

router.route('/:id')
    .delete(deleteMood);

module.exports = router;
