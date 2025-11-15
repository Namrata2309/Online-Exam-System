// src/models/Attempt.js
const { mongoose } = require('../config/database');

const attemptSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  startedAt: {
    type: Date,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  submittedAt: {
    type: Date,
  },
  score: {
    type: Number,
  },
  status: {
    type: String,
    enum: ['in_progress', 'submitted', 'graded'],
    default: 'in_progress',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

attemptSchema.index({ examId: 1 });
attemptSchema.index({ studentId: 1 });
attemptSchema.index({ status: 1 });

module.exports = mongoose.model('Attempt', attemptSchema);
