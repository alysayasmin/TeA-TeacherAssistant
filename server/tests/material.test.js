'use strict';

const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { MISSING_ID, cleanDatabase, createUser, tokenFor, auth } = require('./testUtils');

let teacher, otherTeacher, student, outsider, course, otherCourse, material;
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
    db.Course.create({ name: 'Biology', teacherId: teacher.id }),
    db.Course.create({ name: 'Physics', teacherId: otherTeacher.id })
  ]);
  await db.Enrollment.create({ studentId: student.id, courseId: course.id });
  material = await db.Material.create({ title: 'Animalia', content: 'Content', courseId: course.id });
  teacherToken = tokenFor(teacher);
  otherTeacherToken = tokenFor(otherTeacher);
  studentToken = tokenFor(student);
  outsiderToken = tokenFor(outsider);
});


describe('Material CRUD', () => {
  test('owner creates Material and client cannot override courseId', async () => {
    const response = await request(app).post(`/courses/${course.id}/materials`).set('Authorization', auth(teacherToken)).send({
      title: 'Plantae', content: 'Plant content', courseId: otherCourse.id
    });
    expect(response.status).toBe(201);
    expect(response.body.courseId).toBe(course.id);
  });

  test('create rejects Student, other Teacher, missing Course, and invalid data', async () => {
    const body = { title: 'X', content: 'Y' };
    expect((await request(app).post(`/courses/${course.id}/materials`).set('Authorization', auth(studentToken)).send(body)).status).toBe(403);
    expect((await request(app).post(`/courses/${course.id}/materials`).set('Authorization', auth(otherTeacherToken)).send(body)).status).toBe(403);
    expect((await request(app).post(`/courses/${MISSING_ID}/materials`).set('Authorization', auth(teacherToken)).send(body)).status).toBe(404);
    expect((await request(app).post(`/courses/${course.id}/materials`).set('Authorization', auth(teacherToken)).send({})).status).toBe(400);
    expect((await request(app).post(`/courses/${course.id}/materials`).set('Authorization', auth(teacherToken)).send({ title: '', content: '' })).status).toBe(400);
  });

  test('owner and enrolled Student list and read Materials', async () => {
    for (const token of [teacherToken, studentToken]) {
      const list = await request(app).get(`/courses/${course.id}/materials`).set('Authorization', auth(token));
      expect(list.status).toBe(200);
      expect(list.body[0].id).toBe(material.id);
      expect((await request(app).get(`/materials/${material.id}`).set('Authorization', auth(token))).status).toBe(200);
    }
  });

  test('outsider and other Teacher cannot read Materials', async () => {
    expect((await request(app).get(`/courses/${course.id}/materials`).set('Authorization', auth(outsiderToken))).status).toBe(403);
    expect((await request(app).get(`/courses/${course.id}/materials`).set('Authorization', auth(otherTeacherToken))).status).toBe(403);
    expect((await request(app).get(`/materials/${material.id}`).set('Authorization', auth(outsiderToken))).status).toBe(403);
    expect((await request(app).get(`/materials/${MISSING_ID}`).set('Authorization', auth(teacherToken))).status).toBe(404);
    expect((await request(app).get(`/courses/${MISSING_ID}/materials`).set('Authorization', auth(teacherToken))).status).toBe(404);
  });

  test('owner updates Material while Student and other Teacher cannot', async () => {
    const response = await request(app).put(`/materials/${material.id}`).set('Authorization', auth(teacherToken)).send({
      title: 'Updated', isAiGenerated: true
    });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.objectContaining({ title: 'Updated', isAiGenerated: true }));
    expect((await request(app).put(`/materials/${material.id}`).set('Authorization', auth(studentToken)).send({ title: 'Hack' })).status).toBe(403);
    expect((await request(app).put(`/materials/${material.id}`).set('Authorization', auth(otherTeacherToken)).send({ title: 'Hack' })).status).toBe(403);
    expect((await request(app).put(`/materials/${MISSING_ID}`).set('Authorization', auth(teacherToken)).send({ title: 'X' })).status).toBe(404);
  });

  test('owner deletes Material while Student and other Teacher cannot', async () => {
    expect((await request(app).delete(`/materials/${material.id}`).set('Authorization', auth(studentToken))).status).toBe(403);
    expect((await request(app).delete(`/materials/${material.id}`).set('Authorization', auth(otherTeacherToken))).status).toBe(403);
    expect((await request(app).delete(`/materials/${material.id}`).set('Authorization', auth(teacherToken))).status).toBe(200);
    expect(await db.Material.findById(material.id)).toBeNull();
    expect((await request(app).delete(`/materials/${MISSING_ID}`).set('Authorization', auth(teacherToken))).status).toBe(404);
  });
});
