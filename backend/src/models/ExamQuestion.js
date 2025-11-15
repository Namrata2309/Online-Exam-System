// src/models/ExamQuestion.js
const { mongoose } = require('../config/database');

const examQuestionSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

examQuestionSchema.index({ examId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('ExamQuestion', examQuestionSchema);
