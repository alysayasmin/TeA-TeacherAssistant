'use strict';

const { model, mongoose, schemaOptions, serialize } = require('./shared');

const optionSchema = new mongoose.Schema({
  optionText: { type: String, required: true, trim: true, minlength: 1 },
  isCorrect: { type: Boolean, required: true, default: false }
}, { strict: 'throw', toJSON: { transform: serialize } });

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true, trim: true, minlength: 1 },
  options: { type: [optionSchema], required: true, validate: [(value) => Array.isArray(value) && value.length >= 2, 'Each question requires at least two options'] }
}, { strict: 'throw', toJSON: { transform: serialize } });

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
  description: { type: String, trim: true },
  source: { type: String, required: true, enum: ['manual', 'ai'], default: 'manual' },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true },
  quizFamilyId: { type: mongoose.Schema.Types.ObjectId, required: true },
  version: { type: Number, required: true, default: 1, min: 1, validate: { validator: Number.isSafeInteger, message: 'version must be a safe integer' } },
  previousQuizId: { type: mongoose.Schema.Types.ObjectId, default: null },
  isCurrent: { type: Boolean, required: true, default: true },
  questions: { type: [questionSchema], required: true, validate: [(value) => Array.isArray(value) && value.length >= 1, 'Quiz requires at least one question'] }
}, { ...schemaOptions, collection: 'quizzes' });

quizSchema.pre('validate', function setInitialFamilyId(next) {
  if (!this.quizFamilyId && this.version === 1) this.quizFamilyId = this._id;
  next();
});
quizSchema.path('previousQuizId').validate(function validatePreviousQuiz(value) {
  return this.version === 1 ? value === null : value instanceof mongoose.Types.ObjectId;
}, 'previousQuizId must be null for version 1 and required for revisions');
quizSchema.path('questions').validate(function validateCorrectOptions(questions) {
  return questions.every((question) => question.options.filter((option) => option.isCorrect).length === 1);
}, 'Each question requires exactly one correct option');
quizSchema.index({ courseId: 1, isCurrent: 1, createdAt: -1 });
quizSchema.index({ quizFamilyId: 1, version: 1 }, { unique: true });
quizSchema.index({ quizFamilyId: 1 }, { unique: true, partialFilterExpression: { isCurrent: true } });

module.exports = model('MongoQuiz', quizSchema);
