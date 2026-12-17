'use strict';

const mockGenerateQuiz = jest.fn();
jest.mock('../services/geminiService', () => ({ generateQuiz: mockGenerateQuiz, generateLearningMaterial: jest.fn(), askTea: jest.fn() }));

const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { MISSING_ID, cleanDatabase, createUser, tokenFor, auth } = require('./testUtils');

const payload = {
  title: 'Basics',
  description: 'Two questions',
  source: 'manual',
  questions: [
    { questionText: 'Q1', options: [{ optionText: 'Wrong', isCorrect: false }, { optionText: 'Right', isCorrect: true }] },
    { questionText: 'Q2', options: [{ optionText: 'Right', isCorrect: true }, { optionText: 'Wrong', isCorrect: false }] }
  ]
};

let teacher, other, student, student2, outsider, course, quiz, material;
const api = (method, path, user) => request(app)[method](path).set('Authorization', auth(tokenFor(user)));

async function createQuiz(body = payload) {
  const response = await api('post', `/courses/${course.id}/quizzes`, teacher).send(body);
  expect(response.status).toBe(201);
  return response.body;
}

// Answers Q1 wrong and Q2 right (score 50).
const halfRightAnswers = (q) => q.questions.map((question) => ({
  questionId: question.id,
  optionId: question.options[1].id,
  isCorrect: true,
  score: 100
}));

beforeEach(async () => {
  await cleanDatabase(db);
  [teacher, other, student, student2, outsider] = await Promise.all([
    createUser(db, { email: 'qt@test.local' }),
    createUser(db, { email: 'qo@test.local' }),
    createUser(db, { email: 'qs@test.local', role: 'Student' }),
    createUser(db, { email: 'qs2@test.local', role: 'Student' }),
    createUser(db, { email: 'qx@test.local', role: 'Student' })
  ]);
  course = await db.Course.create({ name: 'Quiz Course', subject: 'Math', teacherId: teacher.id });
  await db.Enrollment.insertMany([{ studentId: student.id, courseId: course.id }, { studentId: student2.id, courseId: course.id }]);
  material = await db.Material.create({ title: 'Lesson', content: 'Material context', courseId: course.id });
  mockGenerateQuiz.mockReset().mockResolvedValue({ ...payload, source: 'ai' });
  quiz = await createQuiz();
});

describe('Quiz CRUD and validation', () => {
  test('creates embedded questions/options and reads without leaking answers to student', async () => {
    expect(quiz.questions).toHaveLength(2);
    expect(quiz.questions[0].options).toHaveLength(2);
    expect(quiz.questions[0].options[1].isCorrect).toBe(true);
    const list = await api('get', `/courses/${course.id}/quizzes`, student);
    expect(list.status).toBe(200);
    expect(list.body[0].questions[0].options[0].isCorrect).toBeUndefined();
    const detail = await api('get', `/quizzes/${quiz.id}`, student);
    expect(detail.status).toBe(200);
    expect(detail.body.questions[0].options[0].isCorrect).toBeUndefined();
    expect(detail.body.questions[0].options[0].id).toEqual(expect.any(String));
  });

  test('owner updates content in place and deletes quiz', async () => {
    const changed = { ...payload, title: 'Changed', questions: [{ questionText: 'New Q', options: [{ optionText: 'A', isCorrect: true }, { optionText: 'B', isCorrect: false }] }] };
    const response = await api('put', `/quizzes/${quiz.id}`, teacher).send(changed);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(quiz.id);
    expect(response.body.questions).toHaveLength(1);
    expect(response.body.title).toBe('Changed');
    expect((await api('delete', `/quizzes/${quiz.id}`, teacher)).status).toBe(200);
    expect(await db.Quiz.findById(quiz.id)).toBeNull();
  });

  test('editing an attempted quiz publishes a new version and keeps the old attempt intact', async () => {
    const submitted = await api('post', `/quizzes/${quiz.id}/submit`, student).send({ answers: halfRightAnswers(quiz) });
    expect(submitted.status).toBe(201);
    const response = await api('put', `/quizzes/${quiz.id}`, teacher).send({ ...payload, title: 'Revised' });
    expect(response.status).toBe(200);
    expect(response.body.id).not.toBe(quiz.id);
    expect(response.body).toEqual(expect.objectContaining({ title: 'Revised', version: 2, previousQuizId: quiz.id, isCurrent: true }));
    const list = await api('get', `/courses/${course.id}/quizzes`, teacher);
    expect(list.body.map((q) => q.id)).toEqual([response.body.id]);
    expect((await db.Quiz.findById(quiz.id)).isCurrent).toBe(false);
    expect((await api('get', `/quiz-attempts/${submitted.body.id}`, student)).body.answers).toHaveLength(2);
    expect((await api('put', `/quizzes/${quiz.id}`, teacher).send(payload)).status).toBe(409);
    expect((await api('delete', `/quizzes/${response.body.id}`, teacher)).status).toBe(200);
    expect(await db.Quiz.countDocuments()).toBe(0);
    expect(await db.QuizAttempt.countDocuments()).toBe(0);
  });

  test.each([
    { ...payload, title: '' },
    { ...payload, questions: [] },
    { ...payload, questions: [{ questionText: 'Q', options: [] }] },
    { ...payload, questions: [{ questionText: 'Q', options: [{ optionText: 'A', isCorrect: false }, { optionText: 'B', isCorrect: false }] }] },
    { ...payload, questions: [{ questionText: 'Q', options: [{ optionText: 'A', isCorrect: true }, { optionText: 'B', isCorrect: true }] }] }
  ])('rejects invalid quiz %# without persisting', async (body) => {
    const before = await db.Quiz.countDocuments();
    expect((await api('post', `/courses/${course.id}/quizzes`, teacher).send(body)).status).toBe(400);
    expect(await db.Quiz.countDocuments()).toBe(before);
  });

  test('enforces ownership, enrollment, roles and not-found branches', async () => {
    expect((await api('post', `/courses/${course.id}/quizzes`, student).send(payload)).status).toBe(403);
    expect((await api('post', `/courses/${course.id}/quizzes`, other).send(payload)).status).toBe(403);
    expect((await api('get', `/courses/${course.id}/quizzes`, outsider)).status).toBe(403);
    expect((await api('put', `/quizzes/${quiz.id}`, other).send(payload)).status).toBe(403);
    expect((await api('delete', `/quizzes/${quiz.id}`, student)).status).toBe(403);
    expect((await api('post', `/courses/${MISSING_ID}/quizzes`, teacher).send(payload)).status).toBe(404);
    for (const method of ['get', 'put', 'delete']) {
      expect((await api(method, `/quizzes/${MISSING_ID}`, teacher).send(payload)).status).toBe(404);
      expect((await api(method, '/quizzes/not-an-id', teacher).send(payload)).status).toBe(404);
    }
  });
});

describe('AI quiz preview', () => {
  test('returns preview without saving', async () => {
    const before = await db.Quiz.countDocuments();
    const response = await api('post', `/materials/${material.id}/generate-quiz`, teacher).send({ numberOfQuestions: 2, difficulty: 'medium' });
    expect(response.status).toBe(200);
    expect(response.body.data.source).toBe('ai');
    expect(await db.Quiz.countDocuments()).toBe(before);
    expect(mockGenerateQuiz).toHaveBeenCalledWith(expect.objectContaining({ material: expect.objectContaining({ id: material.id }), numberOfQuestions: 2 }));
  });

  test('rejects student, wrong owner, missing material and AI failure', async () => {
    expect((await api('post', `/materials/${material.id}/generate-quiz`, student).send({ numberOfQuestions: 2 })).status).toBe(403);
    expect((await api('post', `/materials/${material.id}/generate-quiz`, other).send({ numberOfQuestions: 2 })).status).toBe(403);
    expect((await api('post', `/materials/${MISSING_ID}/generate-quiz`, teacher).send({ numberOfQuestions: 2 })).status).toBe(404);
    mockGenerateQuiz.mockRejectedValue({ name: 'AIServiceError' });
    expect((await api('post', `/materials/${material.id}/generate-quiz`, teacher).send({ numberOfQuestions: 2 })).status).toBe(502);
  });
});

describe('Quiz submission, results and analytics', () => {
  test('scores server-side, ignores forged fields and prevents duplicates', async () => {
    const answers = halfRightAnswers(quiz);
    const response = await api('post', `/quizzes/${quiz.id}/submit`, student).send({ answers, score: 100 });
    expect(response.status).toBe(201);
    expect(response.body.score).toBe(50);
    expect(response.body.answers.filter((a) => a.isCorrect)).toHaveLength(1);
    expect((await api('post', `/quizzes/${quiz.id}/submit`, student).send({ answers })).status).toBe(409);
    const own = await api('get', `/quiz-attempts/${response.body.id}`, student);
    expect(own.status).toBe(200);
    expect(own.body.answers).toHaveLength(2);
    expect((await api('get', `/quiz-attempts/${response.body.id}`, student2)).status).toBe(403);
    const results = await api('get', `/quizzes/${quiz.id}/results`, teacher);
    expect(results.status).toBe(200);
    expect(results.body[0].student.email).toBe(student.email);
    expect(results.body[0].studentId).toBe(student.id);
    expect((await api('get', `/quizzes/${quiz.id}/results`, other)).status).toBe(403);
  });

  test('validates submit access and answer integrity', async () => {
    expect((await api('post', `/quizzes/${quiz.id}/submit`, teacher).send({ answers: [] })).status).toBe(403);
    expect((await api('post', `/quizzes/${quiz.id}/submit`, outsider).send({ answers: [] })).status).toBe(403);
    expect((await api('post', `/quizzes/${MISSING_ID}/submit`, student).send({ answers: [] })).status).toBe(404);
    expect((await api('post', `/quizzes/${quiz.id}/submit`, student).send({ answers: [] })).status).toBe(400);
    const wrong = [
      { questionId: quiz.questions[0].id, optionId: quiz.questions[1].options[0].id },
      { questionId: quiz.questions[1].id, optionId: quiz.questions[1].options[0].id }
    ];
    expect((await api('post', `/quizzes/${quiz.id}/submit`, student).send({ answers: wrong })).status).toBe(400);
    expect((await api('get', `/quiz-attempts/${MISSING_ID}`, student)).status).toBe(404);
    expect((await api('get', `/quizzes/${MISSING_ID}/results`, teacher)).status).toBe(404);
  });

  test('returns controlled course analytics including zero and nonzero attempts', async () => {
    let response = await api('get', `/courses/${course.id}/analytics`, teacher);
    expect(response.body).toEqual({ totalStudents: 2, totalMaterials: 1, totalQuizzes: 1, averageQuizScore: 0, completedAttempts: 0 });
    const answers = [{ questionId: quiz.questions[0].id, optionId: quiz.questions[0].options[0].id, isCorrect: false }];
    await db.QuizAttempt.insertMany([
      { score: 50, submittedAt: new Date(), studentId: student.id, quizId: quiz.id, courseId: course.id, answers },
      { score: 100, submittedAt: new Date(), studentId: student2.id, quizId: quiz.id, courseId: course.id, answers }
    ]);
    response = await api('get', `/courses/${course.id}/analytics`, teacher);
    expect(response.body.averageQuizScore).toBe(75);
    expect(response.body.completedAttempts).toBe(2);
    expect((await api('get', `/courses/${course.id}/analytics`, other)).status).toBe(403);
    expect((await api('get', `/courses/${course.id}/analytics`, student)).status).toBe(403);
    expect((await api('get', `/courses/${MISSING_ID}/analytics`, teacher)).status).toBe(404);
  });
});
