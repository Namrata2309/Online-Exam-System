// src/services/gradingService.js
const Attempt = require('../models/Attempt');
const Response = require('../models/Response');
const Question = require('../models/Question');
const ExamQuestion = require('../models/ExamQuestion');

class GradingService {
  async gradeAttempt(attemptId) {
    try {
      const attempt = await Attempt.findById(attemptId);

      if (!attempt) {
        throw new Error('Attempt not found');
      }

      // Get all questions in the exam
      const examQuestions = await ExamQuestion.find({ examId: attempt.examId });
      const questionIds = examQuestions.map(eq => eq.questionId);

      // Get all responses for this attempt
      const responses = await Response.find({ attemptId });

      let totalScore = 0;
      let scoredCount = 0;

      // Score each question
      for (const questionId of questionIds) {
        const question = await Question.findById(questionId);
        const response = responses.find(r => r.questionId.toString() === questionId.toString());

        const score = this.scoreQuestion(
          question.type,
          response?.response,
          question.options,
          question.maxScore
        );
        totalScore += score;
        scoredCount++;
      }

      // Update attempt with final score
      attempt.score = totalScore;
      attempt.status = 'graded';
      await attempt.save();

      return { attemptId, totalScore, status: 'graded' };
    } catch (error) {
      console.error('Grading error:', error);
      throw error;
    }
  }

  scoreQuestion(type, response, options, maxScore) {
    if (!response) return 0;

    switch (type) {
      case 'mcq':
        return this.scoreMCQ(response, options, maxScore);
      case 'true_false':
        return this.scoreTrueFalse(response, options, maxScore);
      case 'short_answer':
        return this.scoreShortAnswer(response, options, maxScore);
      default:
        return 0;
    }
  }

  scoreMCQ(response, options, maxScore) {
    const correct = options.filter(o => o.is_correct).map(o => o.id);
    const isCorrect = JSON.stringify(response.sort()) === JSON.stringify(correct.sort());
    return isCorrect ? maxScore : 0;
  }

  scoreTrueFalse(response, options, maxScore) {
    const correctOption = options.find(o => o.is_correct);
    return response.selected === correctOption?.id ? maxScore : 0;
  }

  scoreShortAnswer(response, options, maxScore) {
    const acceptableAnswers = options.map(o => o.text.toLowerCase());
    const studentAnswer = response.text.toLowerCase();
    return acceptableAnswers.includes(studentAnswer) ? maxScore : 0;
  }
}

module.exports = new GradingService();
