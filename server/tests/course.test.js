'use strict';

const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { MISSING_ID, cleanDatabase, createUser, tokenFor, auth } = require('./testUtils');

let teacher;
let otherTeacher;
let student;
let otherStudent;
let teacherToken;
let otherTeacherToken;
let studentToken;
let otherStudentToken;

beforeEach(async () => {
  await cleanDatabase(db);
  [teacher, otherTeacher, student, otherStudent] = await Promise.all([
    createUser(db, { email: 'teacher@test.local', password: null }),
    createUser(db, { email: 'other-teacher@test.local', password: null }),
    createUser(db, { email: 'student@test.local', password: null, role: 'Student' }),
    createUser(db, { email: 'other-student@test.local', password: null, role: 'Student' })
  ]);
  teacherToken = tokenFor(teacher);
  otherTeacherToken = tokenFor(otherTeacher);
  studentToken = tokenFor(student);
  otherStudentToken = tokenFor(otherStudent);
});


const createCourse = (owner = teacher, overrides = {}) => db.Course.create({
  name: 'Biology', description: 'Biology course', teacherId: owner.id, ...overrides
});

describe('Course CRUD', () => {
  test('Teacher creates a Course using JWT ownership', async () => {
    const response = await request(app).post('/courses').set('Authorization', auth(teacherToken)).send({
      name: 'Biology', description: 'Class', teacherId: otherTeacher.id
    });
    expect(response.status).toBe(201);
    expect(response.body.teacherId).toBe(teacher.id);
  });

  test('Student cannot create and missing Course name is validated', async () => {
    expect((await request(app).post('/courses').set('Authorization', auth(studentToken)).send({ name: 'Nope' })).status).toBe(403);
    expect((await request(app).post('/courses').set('Authorization', auth(teacherToken)).send({})).status).toBe(400);
    expect((await request(app).post('/courses').set('Authorization', auth(teacherToken)).send({ name: '' })).status).toBe(400);
  });

  test('Teacher lists only owned Courses', async () => {
    const own = await createCourse();
    await createCourse(otherTeacher, { name: 'Other' });
    const response = await request(app).get('/courses').set('Authorization', auth(teacherToken));
    expect(response.status).toBe(200);
    expect(response.body.map((course) => course.id)).toEqual([own.id]);
  });

  test('owner gets Course; other Teacher and missing id are rejected', async () => {
    const course = await createCourse();
    expect((await request(app).get(`/courses/${course.id}`).set('Authorization', auth(teacherToken))).status).toBe(200);
    expect((await request(app).get(`/courses/${course.id}`).set('Authorization', auth(otherTeacherToken))).status).toBe(403);
    expect((await request(app).get(`/courses/${MISSING_ID}`).set('Authorization', auth(teacherToken))).status).toBe(404);
  });

  test('owner updates Course while other roles cannot', async () => {
    const course = await createCourse();
    const response = await request(app).put(`/courses/${course.id}`).set('Authorization', auth(teacherToken)).send({
      name: 'Updated', meetingLink: 'https://meet.test/class'
    });
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Updated');
    expect((await request(app).put(`/courses/${course.id}`).set('Authorization', auth(otherTeacherToken)).send({ name: 'Hack' })).status).toBe(403);
    expect((await request(app).put(`/courses/${course.id}`).set('Authorization', auth(studentToken)).send({ name: 'Hack' })).status).toBe(403);
    expect((await request(app).put(`/courses/${MISSING_ID}`).set('Authorization', auth(teacherToken)).send({ name: 'X' })).status).toBe(404);
  });

  test('owner deletes Course while other roles cannot', async () => {
    const course = await createCourse();
    expect((await request(app).delete(`/courses/${course.id}`).set('Authorization', auth(otherTeacherToken))).status).toBe(403);
    expect((await request(app).delete(`/courses/${course.id}`).set('Authorization', auth(studentToken))).status).toBe(403);
    expect((await request(app).delete(`/courses/${course.id}`).set('Authorization', auth(teacherToken))).status).toBe(200);
    expect(await db.Course.findById(course.id)).toBeNull();
    expect((await request(app).delete(`/courses/${MISSING_ID}`).set('Authorization', auth(teacherToken))).status).toBe(404);
  });

  test('enrolled Student lists and reads Course; outsider is forbidden', async () => {
    const course = await createCourse();
    await db.Enrollment.create({ studentId: student.id, courseId: course.id });
    const list = await request(app).get('/courses').set('Authorization', auth(studentToken));
    expect(list.body.map((item) => item.id)).toEqual([course.id]);
    expect((await request(app).get(`/courses/${course.id}`).set('Authorization', auth(studentToken))).status).toBe(200);
    expect((await request(app).get(`/courses/${course.id}`).set('Authorization', auth(otherStudentToken))).status).toBe(403);
  });
});

describe('Enrollment', () => {
  test('Student enrolls using JWT identity and duplicate is rejected', async () => {
    const course = await createCourse();
    const response = await request(app).post(`/courses/${course.id}/enroll`).set('Authorization', auth(studentToken)).send({ studentId: otherStudent.id });
    expect(response.status).toBe(201);
    expect(response.body.studentId).toBe(student.id);
    const duplicate = await request(app).post(`/courses/${course.id}/enroll`).set('Authorization', auth(studentToken));
    expect(duplicate.status).toBe(400);
    expect(duplicate.body.message).toBe('Kamu sudah terdaftar di kelas ini');
  });

  test('Teacher cannot enroll and nonexistent Course is rejected', async () => {
    const course = await createCourse();
    expect((await request(app).post(`/courses/${course.id}/enroll`).set('Authorization', auth(teacherToken))).status).toBe(403);
    expect((await request(app).post(`/courses/${MISSING_ID}/enroll`).set('Authorization', auth(studentToken))).status).toBe(404);
  });

  test('owner lists Students without passwords; other users cannot', async () => {
    const course = await createCourse();
    await db.Enrollment.create({ studentId: student.id, courseId: course.id });
    const response = await request(app).get(`/courses/${course.id}/students`).set('Authorization', auth(teacherToken));
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].password).toBeUndefined();
    expect((await request(app).get(`/courses/${course.id}/students`).set('Authorization', auth(otherTeacherToken))).status).toBe(403);
    expect((await request(app).get(`/courses/${course.id}/students`).set('Authorization', auth(studentToken))).status).toBe(403);
    expect((await request(app).get(`/courses/${MISSING_ID}/students`).set('Authorization', auth(teacherToken))).status).toBe(404);
  });

  test('Student can unenroll while Teacher and missing enrollment cannot', async () => {
    const course = await createCourse();
    await db.Enrollment.create({ studentId: student.id, courseId: course.id });
    expect((await request(app).delete(`/courses/${course.id}/enroll`).set('Authorization', auth(teacherToken))).status).toBe(403);
    expect((await request(app).delete(`/courses/${course.id}/enroll`).set('Authorization', auth(studentToken))).status).toBe(200);
    expect((await request(app).delete(`/courses/${course.id}/enroll`).set('Authorization', auth(studentToken))).status).toBe(404);
  });
});
