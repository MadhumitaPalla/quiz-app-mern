const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// Fetch all questions
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new question
router.post('/add', async (req, res) => {
  const question = new Question({
    questionText: req.body.questionText,
    options: req.body.options,
    correctAnswer: req.body.correctAnswer,
    category: req.body.category
  });
  try {
    const newQuestion = await question.save();
    res.status(201).json(newQuestion);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;