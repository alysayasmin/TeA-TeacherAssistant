'use strict';

const { Material, Quiz, QuizAttempt } = require('../models');
const { courseAccess, findByIdOrThrow, sameId } = require('../helpers/access');
const { generateQuiz } = require('../services/geminiService');

const badRequest = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

function validateQuiz(body) {
  if (!body.title || !Array.isArray(body.questions) || !body.questions.length) {
    throw badRequest('Quiz title and at least one question are required');
  }
  for (const q of body.questions) {
    if (!q.questionText || !Array.isArray(q.options) || q.options.length < 2 || q.options.filter((o) => o.isCorrect === true).length !== 1) {
      throw badRequest('Each question requires options and exactly one correct answer');
    }
  }
}

const quizFields = (body) => ({
  title: body.title,
  description: body.description,
  source: body.source || 'manual',
  questions: body.questions.map((q) => ({
    questionText: q.questionText,
    options: q.options.map((o) => ({ optionText: o.optionText, isCorrect: !!o.isCorrect }))
  }))
});

// Students never see which option is correct.
const quizResponse = (quiz, user) => {
  const json = quiz.toJSON();
  if (user.role === 'Student') {
    for (const question of json.questions) for (const option of question.options) delete option.isCorrect;
  }
  return json;
};

class QuizController {
  static async list(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user);
      const quizzes = await Quiz.find({ courseId: course._id, isCurrent: true }).sort({ _id: 1 });
      res.json(quizzes.map((quiz) => quizResponse(quiz, req.user)));
    } catch (e) { next(e); }
  }

  static async create(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user, { owner: true });
      validateQuiz(req.body);
      const quiz = await Quiz.create({ ...quizFields(req.body), courseId: course._id });
      res.status(201).json(quizResponse(quiz, req.user));
    } catch (e) { next(e); }
  }

  static async get(req, res, next) {
    try {
      const quiz = await findByIdOrThrow(Quiz, req.params.id);
      await courseAccess(quiz.courseId, req.user);
      res.json(quizResponse(quiz, req.user));
    } catch (e) { next(e); }
  }

  static async update(req, res, next) {
    try {
      const quiz = await findByIdOrThrow(Quiz, req.params.id);
      await courseAccess(quiz.courseId, req.user, { owner: true });
      validateQuiz(req.body);

      if (!await QuizAttempt.exists({ quizId: quiz._id })) {
        quiz.set(quizFields(req.body));
        await quiz.save();
        return res.json(quizResponse(quiz, req.user));
      }
      if (!quiz.isCurrent) throw badRequest('Only the current quiz version can be revised', 409);

      // Attempts point at this version's question/option ids, so keep it and publish a new version.
      quiz.isCurrent = false;
      await quiz.save();
      try {
        const revision = await Quiz.create({
          ...quizFields(req.body),
          courseId: quiz.courseId,
          quizFamilyId: quiz.quizFamilyId,
          version: quiz.version + 1,
          previousQuizId: quiz._id,
          isCurrent: true
        });
        res.json(quizResponse(revision, req.user));
      } catch (error) {
        quiz.isCurrent = true;
        await quiz.save();
        throw error;
      }
    } catch (e) { next(e); }
  }

  static async remove(req, res, next) {
    try {
      const quiz = await findByIdOrThrow(Quiz, req.params.id);
      await courseAccess(quiz.courseId, req.user, { owner: true });
      const versionIds = await Quiz.find({ quizFamilyId: quiz.quizFamilyId }).distinct('_id');
      await QuizAttempt.deleteMany({ quizId: { $in: versionIds } });
      await Quiz.deleteMany({ _id: { $in: versionIds } });
      res.json({ message: 'Quiz deleted successfully' });
    } catch (e) { next(e); }
  }

  static async generate(req, res, next) {
    try {
      const material = await findByIdOrThrow(Material, req.params.materialId);
      await courseAccess(material.courseId, req.user, { owner: true });
      res.json({ data: await generateQuiz({ material, ...req.body }) });
    } catch (e) { next(e); }
  }

  static async submit(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const quiz = await findByIdOrThrow(Quiz, req.params.quizId);
      await courseAccess(quiz.courseId, req.user);
      if (await QuizAttempt.exists({ studentId: req.user.id, quizId: quiz._id })) {
        throw badRequest('Quiz has already been submitted', 409);
      }
      const { answers } = req.body;
      if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
        throw badRequest('Every quiz question must be answered');
      }
      const rows = quiz.questions.map((question) => {
        const answer = answers.find((a) => sameId(a?.questionId, question._id));
        const option = answer && question.options.find((o) => sameId(o._id, answer.optionId));
        if (!option) throw badRequest('Invalid question or option');
        return { questionId: question._id, optionId: option._id, isCorrect: option.isCorrect };
      });
      const attempt = await QuizAttempt.create({
        score: rows.filter((row) => row.isCorrect).length / quiz.questions.length * 100,
        submittedAt: new Date(),
        studentId: req.user.id,
        quizId: quiz._id,
        courseId: quiz.courseId,
        answers: rows
      });
      res.status(201).json(attempt);
    } catch (e) { next(e); }
  }

  static async attempt(req, res, next) {
    try {
      const attempt = await findByIdOrThrow(QuizAttempt, req.params.id);
      if (req.user.role !== 'Student' || !sameId(attempt.studentId, req.user.id)) throw { name: 'Forbidden' };
      res.json(attempt);
    } catch (e) { next(e); }
  }

  static async results(req, res, next) {
    try {
      const quiz = await findByIdOrThrow(Quiz, req.params.quizId);
      await courseAccess(quiz.courseId, req.user, { owner: true });
      const attempts = await QuizAttempt.find({ quizId: quiz._id })
        .sort({ submittedAt: -1 })
        .populate('studentId', 'name email');
      res.json(attempts.map((attempt) => {
        const student = attempt.studentId;
        const json = attempt.toJSON();
        json.studentId = student?._id ?? student;
        json.student = student?.name !== undefined ? { id: student.id, name: student.name, email: student.email } : null;
        return json;
      }));
    } catch (e) { next(e); }
  }
}

module.exports = QuizController;
