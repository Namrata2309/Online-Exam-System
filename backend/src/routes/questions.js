// src/routes/questions.js
const express = require('express');
const router = express.Router();
const { mongoose } = require('../config/database');
const Question = require('../models/Question');
const ExamQuestion = require('../models/ExamQuestion');
const { authenticateToken, authorize } = require('../middleware/auth');

// POST /api/questions (create)
router.post('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { type, stem, options, max_score, metadata, exam_id } = req.body;

    const question = new Question({
      _id: new mongoose.Types.ObjectId(),
      teacherId: req.user.id,
      type,
      stem,
      options: options || [],
      maxScore: max_score || 1,
      metadata: metadata || {}
    });

    await question.save();

    if (exam_id) {
      const maxOrder = await ExamQuestion.findOne({ examId: exam_id }).sort({ order: -1 });
      const order = (maxOrder?.order || 0) + 1;

      const examQuestion = new ExamQuestion({
        _id: new mongoose.Types.ObjectId(),
        examId: exam_id,
        questionId: question._id,
        order
      });

      await examQuestion.save();
    }

    res.status(201).json({
      id: question._id,
      type: question.type,
      stem: question.stem,
      maxScore: question.maxScore,
      createdAt: question.createdAt
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/questions (teacher's question bank)
router.get('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const questions = await Question.find({ teacherId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    res.json(questions);
  } catch (error) {
    console.error('List questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/questions/:id (details)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
