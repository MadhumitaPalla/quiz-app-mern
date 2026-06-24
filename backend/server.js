const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB Cluster
// Connect to MongoDB Cluster (Cleaned up for newer Mongoose versions)
mongoose.connect('mongodb://127.0.0.1:27017/quiz-app')
  .then(() => console.log('🔌 Connected to MongoDB Cluster (quizArcade)'))
  .catch(err => console.error('❌ Database connection failure:', err));
// ==========================================
// 📝 DATA DEFINITIONS & SCHEMAS
// ==========================================

// 1. Questions Schema
const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: String, required: true },
  category: { type: String, default: 'General' }
});
const Question = mongoose.model('Question', questionSchema);

// 2. Leaderboard Schema
const leaderboardSchema = new mongoose.Schema({
  name: { type: String, required: true },
  score: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  animal: { type: String, required: true },
  date: { type: Date, default: Date.now }
});
const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

// ==========================================
// 🔀 API ROUTE ROUTERS
// ==========================================

// --- QUESTION POOL ENDPOINTS ---

// Fetch all questions
app.get('/api/questions', async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Commit a new question to the pool
app.post('/api/questions/add', async (req, res) => {
  try {
    const { questionText, options, correctAnswer, category } = req.body;
    const newQuestion = new Question({ questionText, options, correctAnswer, category });
    await newQuestion.save();
    res.status(201).json({ success: true, message: 'Question committed to pool!' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- LEADERBOARD SCOREBOARD ENDPOINTS ---

// Fetch Top 5 High Scores
app.get('/api/leaderboard', async (req, res) => {
  try {
    const topScores = await Leaderboard.find().sort({ score: -1 }).limit(5);
    res.json(topScores);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Post a new player performance record
app.post('/api/leaderboard/add', async (req, res) => {
  try {
    const { name, score, accuracy, animal } = req.body;
    const scoreEntry = new Leaderboard({ name, score, accuracy, animal });
    await scoreEntry.save();
    res.status(201).json({ success: true, message: 'Performance matrix saved!' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start the core Express engine
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 MERN Server running on port ${PORT}`));