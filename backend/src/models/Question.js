// src/models/Question.js
const { mongoose } = require('../config/database');

const questionSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['mcq', 'true_false', 'short_answer', 'numeric', 'essay'],
    required: true,
  },
  stem: {
    type: String,
    required: true,
  },
  options: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  maxScore: {
    type: Number,
    default: 1,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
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

questionSchema.index({ teacherId: 1 });

module.exports = mongoose.model('Question', questionSchema);
