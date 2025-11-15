// src/routes/attempts.js
const express = require('express');
const router = express.Router();
const { mongoose } = require('../config/database');
const Attempt = require('../models/Attempt');
const Response = require('../models/Response');
// const Exam = require('../models/Exam');
const ExamQuestion = require('../models/ExamQuestion');
const Question = require('../models/Question');
const redisClient = require('../config/redis');
const { authenticateToken } = require('../middleware/auth');

// POST /api/exams/:id/attempts (start attempt)

// GET /api/attempts/:id/question (fetch question)
router.get('/:id/question', authenticateToken, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const attemptId = req.params.id;

    const attempt = await Attempt.findById(attemptId);

    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    if (attempt.studentId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const examQuestions = await ExamQuestion.find({ examId: attempt.examId })
      .sort({ order: 1 })
      .limit(1)
      .skip(page - 1);

    if (examQuestions.length === 0) {
      return res.status(404).json({ error: 'No more questions' });
    }

    const question = await Question.findById(examQuestions[0].questionId);

    res.json({
      id: question._id,
      type: question.type,
      stem: question.stem,
      options: question.options,
      maxScore: question.maxScore
    });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/attempts/:id/response (submit response)
router.post('/:id/response', authenticateToken, async (req, res) => {
  try {
    const { question_id, response } = req.body;
    const attemptId = req.params.id;

    const attempt = await Attempt.findById(attemptId);

    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    if (attempt.studentId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (new Date() > attempt.expiresAt) {
      return res.status(400).json({ error: 'Attempt expired' });
    }

    const existingResponse = await Response.findOne({
      attemptId: attemptId,
      questionId: question_id
    });

    if (existingResponse) {
      existingResponse.response = response;
      existingResponse.updatedAt = new Date();
      await existingResponse.save();
    } else {
      const newResponse = new Response({
        _id: new mongoose.Types.ObjectId(),
        attemptId: attemptId,
        questionId: question_id,
        response
      });
      await newResponse.save();
    }

    await redisClient.setEx(
      `response:${attemptId}:${question_id}`,
      3600,
      JSON.stringify(response)
    );

    res.json({ saved: true });
  } catch (error) {
    console.error('Submit response error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/attempts/:id/submit (finalize)
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const attemptId = req.params.id;

    const attempt = await Attempt.findById(attemptId);

    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    if (attempt.studentId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (attempt.status === 'submitted') {
      return res.status(400).json({ error: 'Attempt already submitted' });
    }

    attempt.status = 'submitted';
    attempt.submittedAt = new Date();
    await attempt.save();

    res.json({ status: 'submitted', grading_status: 'pending' });
  } catch (error) {
    console.error('Submit attempt error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/attempts/:id/result (get result)
router.get('/:id/result', authenticateToken, async (req, res) => {
  try {
    const attemptId = req.params.id;

    const attempt = await Attempt.findById(attemptId);

    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    if (attempt.studentId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({
      id: attempt._id,
      examId: attempt.examId,
      studentId: attempt.studentId,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      score: attempt.score,
      status: attempt.status
    });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
