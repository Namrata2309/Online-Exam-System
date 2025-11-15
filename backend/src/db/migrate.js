// src/db/migrate.js
const { connectDB, mongoose } = require('../config/database');

async function runMigrations() {
  try {
    await connectDB();
    console.log('✓ MongoDB migrations completed (collections auto-created)');
    
    // Create indexes
    const User = require('../models/User');
    const Exam = require('../models/Exam');
    const Question = require('../models/Question');
    const Attempt = require('../models/Attempt');
    const Response = require('../models/Response');
    const ExamQuestion = require('../models/ExamQuestion');
    const AuditLog = require('../models/AuditLog');

    await User.collection.createIndex({ email: 1 });
    await Exam.collection.createIndex({ teacherId: 1 });
    await Exam.collection.createIndex({ startTime: 1, endTime: 1 });
    await Question.collection.createIndex({ teacherId: 1 });
    await Attempt.collection.createIndex({ examId: 1 });
    await Attempt.collection.createIndex({ studentId: 1 });
    await Attempt.collection.createIndex({ status: 1 });
    await Response.collection.createIndex({ attemptId: 1, questionId: 1 }, { unique: true });
    await ExamQuestion.collection.createIndex({ examId: 1, questionId: 1 }, { unique: true });
    await AuditLog.collection.createIndex({ userId: 1 });
    await AuditLog.collection.createIndex({ createdAt: 1 });

    console.log('✓ Indexes created successfully');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

runMigrations();
