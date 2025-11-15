// src/routes/exams.js
const express = require('express');
const router = express.Router();
const { mongoose } = require('../config/database');
const Exam = require('../models/Exam');
const { authenticateToken, authorize } = require('../middleware/auth');
const Attempt = require('../models/Attempt');
const redisClient = require('../config/redis');

// POST /api/exams (teacher)
router.post('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { title, description, time_limit_seconds, start_time, end_time, settings } = req.body;

    const exam = new Exam({
      _id: new mongoose.Types.ObjectId(),
      teacherId: req.user.id,
      title,
      description,
      timeLimitSeconds: time_limit_seconds,
      startTime: start_time,
      endTime: end_time,
      settings: settings || {}
    });

    await exam.save();

    res.status(201).json({
      id: exam._id,
      title: exam.title,
      description: exam.description,
      timeLimitSeconds: exam.timeLimitSeconds,
      startTime: exam.startTime,
      endTime: exam.endTime,
      createdAt: exam.createdAt
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/exams (list)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    let query = {};

    if (req.user.role === 'teacher') {
      query.teacherId = req.user.id;
    } else if (req.user.role !== 'admin') {
      query.endTime = { $gt: new Date() };
    }

    const exams = await Exam.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    res.json(exams);
  } catch (error) {
    console.error('List exams error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/exams/:id (details)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    res.json(exam);
  } catch (error) {
    console.error('Get exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/exams/:id (edit)
router.put('/:id', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { title, description, time_limit_seconds, start_time, end_time } = req.body;

    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    if (exam.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (title) exam.title = title;
    if (description) exam.description = description;
    if (time_limit_seconds) exam.timeLimitSeconds = time_limit_seconds;
    if (start_time) exam.startTime = start_time;
    if (end_time) exam.endTime = end_time;
    exam.updatedAt = new Date();

    await exam.save();

    res.json({
      id: exam._id,
      title: exam.title,
      description: exam.description,
      timeLimitSeconds: exam.timeLimitSeconds,
      startTime: exam.startTime,
      endTime: exam.endTime
    });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/exams/:id
router.delete('/:id', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    if (exam.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Exam.findByIdAndDelete(req.params.id);

    res.json({ message: 'Exam deleted' });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:id/attempts', authenticateToken, async (req, res) => {
  try {
    const examId = req.params.id;
    const userId = req.user.id;

    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    const now = new Date();
    if (now < exam.startTime || now > exam.endTime) {
      return res.status(400).json({ error: 'Exam is not active' });
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + exam.timeLimitSeconds * 1000);

    const attempt = new Attempt({
      _id: new mongoose.Types.ObjectId(),
      examId: examId,
      studentId: userId,
      startedAt,
      expiresAt
    });

    await attempt.save();

    const attemptToken = require('uuid').v4();

    await redisClient.setEx(
      `attempt:${attempt._id}`,
      exam.timeLimitSeconds + 300,
      attemptToken
    );

    res.status(201).json({
      attempt_id: attempt._id,
      attempt_token: attemptToken,
      started_at: attempt.startedAt,
      expires_at: attempt.expiresAt
    });
  } catch (error) {
    console.error('Start attempt error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
