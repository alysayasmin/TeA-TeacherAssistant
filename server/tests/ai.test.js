'use strict';

const mockGenerateLearningMaterial = jest.fn();
const mockAskTea = jest.fn();
jest.mock('../services/geminiService', () => ({
  generateLearningMaterial: mockGenerateLearningMaterial,
  askTea: mockAskTea
}));

const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { MISSING_ID, cleanDatabase, createUser, tokenFor, auth } = require('./testUtils');

let teacher, otherTeacher, student, outsider, course, otherCourse, material, otherMaterial;
let teacherToken, otherTeacherToken, studentToken, outsiderToken;

beforeEach(async () => {
  await cleanDatabase(db);
  [teacher, otherTeacher, student, outsider] = await Promise.all([
    createUser(db, { email: 'teacher@test.local', password: null }),
    createUser(db, { email: 'other@test.local', password: null }),
    createUser(db, { email: 'student@test.local', password: null, role: 'Student' }),
    createUser(db, { email: 'outsider@test.local', password: null, role: 'Student' })
  ]);
  [course, otherCourse] = await Promise.all([
    db.Course.create({ name: 'Biology', description: 'Biology course', teacherId: teacher.id }),
    db.Course.create({ name: 'Physics', teacherId: otherTeacher.id })
  ]);
  await db.Enrollment.create({ studentId: student.id, courseId: course.id });
  [material, otherMaterial] = await Promise.all([
    db.Material.create({ title: 'Animalia', content: 'Animal content', courseId: course.id }),
    db.Material.create({ title: 'Motion', content: 'Physics content', courseId: otherCourse.id })
  ]);
  teacherToken = tokenFor(teacher);
  otherTeacherToken = tokenFor(otherTeacher);
  studentToken = tokenFor(student);
  outsiderToken = tokenFor(outsider);
  mockGenerateLearningMaterial.mockReset().mockResolvedValue({ title: 'AI Draft', content: 'Draft content' });
  mockAskTea.mockReset().mockResolvedValue('AI answer');
});


describe('Generate Material', () => {
  test('owner receives draft without saving Material', async () => {
    const before = await db.Material.countDocuments();
    const response = await request(app).post(`/courses/${course.id}/generate-material`).set('Authorization', auth(teacherToken)).send({
      topic: 'Animalia', grade: '10', duration: 45, difficulty: 'Intermediate', additionalInstructions: 'Arthropoda'
    });
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ title: 'AI Draft', content: 'Draft content', isAiGenerated: true, source: 'ai' });
    expect(mockGenerateLearningMaterial).toHaveBeenCalledWith(expect.objectContaining({ topic: 'Animalia', course: expect.objectContaining({ id: course.id }) }));
    expect(await db.Material.countDocuments()).toBe(before);
  });

  test('rejects Student, other Teacher, missing Course and missing topic', async () => {
    const body = { topic: 'Animalia' };
    expect((await request(app).post(`/courses/${course.id}/generate-material`).set('Authorization', auth(studentToken)).send(body)).status).toBe(403);
    expect((await request(app).post(`/courses/${course.id}/generate-material`).set('Authorization', auth(otherTeacherToken)).send(body)).status).toBe(403);
    expect((await request(app).post(`/courses/${MISSING_ID}/generate-material`).set('Authorization', auth(teacherToken)).send(body)).status).toBe(404);
    expect((await request(app).post(`/courses/${course.id}/generate-material`).set('Authorization', auth(teacherToken)).send({ topic: ' ' })).status).toBe(400);
  });

  test('maps AI service failure to 502', async () => {
    mockGenerateLearningMaterial.mockRejectedValue({ name: 'AIServiceError' });
    const response = await request(app).post(`/courses/${course.id}/generate-material`).set('Authorization', auth(teacherToken)).send({ topic: 'Animalia' });
    expect(response.status).toBe(502);
  });
});

describe('Ask TeA', () => {
  test.each([undefined, 'normal', 'explain', 'example', 'quiz'])('saves successful answer for action %s', async (action) => {
    const body = { courseId: course.id, materialId: material.id, question: 'What is Animalia?' };
    if (action) body.action = action;
    const response = await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send(body);
    expect(response.status).toBe(200);
    const chat = await db.Chat.findById(response.body.data.id);
    expect(JSON.parse(JSON.stringify(chat))).toEqual(expect.objectContaining({
      answer: 'AI answer', userId: student.id, courseId: course.id, materialId: material.id
    }));
    expect(mockAskTea).toHaveBeenCalledWith(expect.objectContaining({ action, material: expect.objectContaining({ id: material.id }) }));
  });

  test('works without Material', async () => {
    const response = await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({
      courseId: course.id, question: 'Course question'
    });
    expect(response.status).toBe(200);
    expect(response.body.data.materialId).toBeNull();
    expect(mockAskTea).toHaveBeenCalledWith(expect.objectContaining({ material: null }));
  });

  test('rejects invalid inputs and access', async () => {
    expect((await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: course.id })).status).toBe(400);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: course.id, question: 'Q', action: 'bad' })).status).toBe(400);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(teacherToken)).send({ courseId: course.id, question: 'Q' })).status).toBe(403);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(outsiderToken)).send({ courseId: course.id, question: 'Q' })).status).toBe(403);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: MISSING_ID, question: 'Q' })).status).toBe(404);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: course.id, materialId: MISSING_ID, question: 'Q' })).status).toBe(404);
    expect((await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: course.id, materialId: otherMaterial.id, question: 'Q' })).status).toBe(404);
  });

  test('does not save Chat when AI fails', async () => {
    mockAskTea.mockRejectedValue({ name: 'AIServiceError' });
    const before = await db.Chat.countDocuments();
    const response = await request(app).post('/ask-tea').set('Authorization', auth(studentToken)).send({ courseId: course.id, question: 'Q' });
    expect(response.status).toBe(502);
    expect(await db.Chat.countDocuments()).toBe(before);
  });
});

describe('Chat history', () => {
  test('Student sees only own Chats with context', async () => {
    await db.Chat.create({ question: 'Mine', answer: 'Answer', userId: student.id, courseId: course.id, materialId: material.id });
    await db.Chat.create({ question: 'Other', answer: 'Answer', userId: outsider.id, courseId: course.id, materialId: null });
    const response = await request(app).get('/chats').set('Authorization', auth(studentToken));
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toEqual(expect.objectContaining({ question: 'Mine' }));
    expect(response.body[0].User).toBeUndefined();
    expect(response.body[0].Course).toEqual({ id: course.id, name: course.name });
    expect(response.body[0].Material).toEqual({ id: material.id, title: material.title });
  });

  test('Teacher cannot access Chat history', async () => {
    expect((await request(app).get('/chats').set('Authorization', auth(teacherToken))).status).toBe(403);
  });
});
