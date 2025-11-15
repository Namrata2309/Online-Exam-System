// src/models/Response.js
const { mongoose } = require('../config/database');

const responseSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  attemptId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attempt',
    required: true,
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  response: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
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

responseSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('Response', responseSchema);
