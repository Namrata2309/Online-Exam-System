// src/routes/reports.js
const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Attempt = require('../models/Attempt');
const User = require('../models/User');
const { authenticateToken, authorize } = require('../middleware/auth');

// GET /api/exams/:id/results (teacher)
router.get('/exams/:id/results', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const examId = req.params.id;

    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    if (exam.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const attempts = await Attempt.find({ examId }).sort({ submittedAt: -1 });

    res.json(attempts);
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/reports/exam/:id/export (CSV export)
router.get('/exam/:id/export', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const examId = req.params.id;
    const format = req.query.format || 'csv';

    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    if (exam.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const attempts = await Attempt.find({ examId })
      .populate('studentId', 'email name')
      .sort({ submittedAt: -1 });

    if (format === 'csv') {
      let csv = 'Email,Name,Score,Status,Started At,Submitted At\n';
      attempts.forEach(attempt => {
        const student = attempt.studentId;
        csv += `"${student.email}","${student.name}",${attempt.score || 'N/A'},"${attempt.status}","${attempt.startedAt}","${attempt.submittedAt || 'N/A'}"\n`;
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="exam-${examId}-results.csv"`);
      res.send(csv);
    } else {
      res.json(attempts);
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
