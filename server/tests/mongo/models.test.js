'use strict';

const mongoose = require('mongoose');
const { Chat, Course, Enrollment, Quiz, QuizAttempt, User } = require('../../models');

const oid = () => new mongoose.Types.ObjectId();
const validQuestion = () => ({ questionText: 'Question', options: [{ optionText: 'Wrong', isCorrect: false }, { optionText: 'Right', isCorrect: true }] });

describe('MongoDB model foundation', () => {
  test('validates and safely serializes an embedded-profile User', async () => {
    const user = new User({ name: 'Alya', email: 'ALYA@example.com', passwordHash: 'hash', profile: { fullName: 'Alya' } });
    await expect(user.validate()).resolves.toBeUndefined();
    const json = user.toJSON();
    expect(json.id).toBe(user._id.toString());
    expect(json.passwordHash).toBeUndefined();
    expect(json.googleId).toBeUndefined();
  });

  test('requires a local password hash and valid ObjectId references', async () => {
    await expect(new User({ name: 'A', email: 'a@example.com', profile: { fullName: 'A' } }).validate()).rejects.toThrow('passwordHash');
    await expect(new Enrollment({ studentId: 'not-an-id', courseId: oid() }).validate()).rejects.toThrow();
  });

  test('defines documented compound and unique indexes', () => {
    expect(User.collection.name).toBe('users');
    expect(QuizAttempt.collection.name).toBe('quizAttempts');
    expect(Enrollment.schema.indexes()).toEqual(expect.arrayContaining([[{ studentId: 1, courseId: 1 }, expect.objectContaining({ unique: true })]]));
    expect(Quiz.schema.indexes()).toEqual(expect.arrayContaining([
      [{ quizFamilyId: 1, version: 1 }, expect.objectContaining({ unique: true })],
      [{ quizFamilyId: 1 }, expect.objectContaining({ unique: true, partialFilterExpression: { isCurrent: true } })]
    ]));
  });

  test('creates an initial Quiz family and validates embedded questions/options', async () => {
    const quiz = new Quiz({ title: 'Quiz', courseId: oid(), questions: [validQuestion()] });
    await expect(quiz.validate()).resolves.toBeUndefined();
    expect(quiz.quizFamilyId.toString()).toBe(quiz._id.toString());
    expect(quiz.version).toBe(1);
    await expect(new Quiz({ title: 'Invalid', courseId: oid(), questions: [{ questionText: 'Q', options: [{ optionText: 'Only', isCorrect: true }] }] }).validate()).rejects.toThrow('at least two options');
  });

  test('requires revision lineage and validates attempts/chat references', async () => {
    await expect(new Quiz({ title: 'Revision', courseId: oid(), quizFamilyId: oid(), version: 2, questions: [validQuestion()] }).validate()).rejects.toThrow('previousQuizId');
    await expect(new QuizAttempt({ studentId: oid(), quizId: oid(), courseId: oid(), score: 50, submittedAt: new Date(), answers: [{ questionId: oid(), optionId: oid(), isCorrect: true }] }).validate()).resolves.toBeUndefined();
    await expect(new Chat({ question: 'Q', answer: 'A', userId: oid(), courseId: oid(), materialId: oid() }).validate()).resolves.toBeUndefined();
    await expect(new Course({ name: 'Course', courseCode: 'tea-1', teacherId: oid() }).validate()).resolves.toBeUndefined();
  });
});
