'use strict';

const { model, mongoose, schemaOptions } = require('./shared');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  optionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  isCorrect: { type: Boolean, required: true }
}, { _id: false, strict: 'throw' });

const quizAttemptSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoUser', required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoQuiz', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  submittedAt: { type: Date, required: true },
  answers: { type: [answerSchema], required: true, validate: [(value) => Array.isArray(value) && value.length >= 1, 'Quiz attempt requires answers'] }
}, { ...schemaOptions, collection: 'quizAttempts' });

quizAttemptSchema.index({ studentId: 1, quizId: 1 }, { unique: true });
quizAttemptSchema.index({ quizId: 1, submittedAt: -1 });
quizAttemptSchema.index({ courseId: 1, submittedAt: -1 });

module.exports = model('MongoQuizAttempt', quizAttemptSchema);
