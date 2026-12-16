'use strict';

const mockUploadBuffer = jest.fn();
jest.mock('../services/cloudinaryService', () => ({ uploadBuffer: mockUploadBuffer }));

const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { MISSING_ID, cleanDatabase, createUser, tokenFor, auth } = require('./testUtils');

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
const png = Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00]);
const webp = Buffer.from('RIFFxxxxWEBPdata');
const pdf = Buffer.from('%PDF-1.4\n%%EOF');
let teacher, otherTeacher, student, course, material;
let teacherToken, otherTeacherToken, studentToken;

beforeEach(async () => {
  await cleanDatabase(db);
  [teacher, otherTeacher, student] = await Promise.all([
    createUser(db, { email: 'teacher@test.local', password: null }),
    createUser(db, { email: 'other@test.local', password: null }),
    createUser(db, { email: 'student@test.local', password: null, role: 'Student' })
  ]);
  course = await db.Course.create({ name: 'Upload', teacherId: teacher.id });
  material = await db.Material.create({ title: 'File', content: 'Content', courseId: course.id });
  teacherToken = tokenFor(teacher);
  otherTeacherToken = tokenFor(otherTeacher);
  studentToken = tokenFor(student);
  mockUploadBuffer.mockReset().mockResolvedValue({
    secure_url: 'https://cdn.test/file', public_id: 'tea/file', resource_type: 'image'
  });
});


describe('Course thumbnail upload', () => {
  test.each([
    ['jpg', jpeg, 'image/jpeg'],
    ['png', png, 'image/png'],
    ['webp', webp, 'image/webp']
  ])('owner uploads valid %s', async (extension, buffer, mime) => {
    const response = await request(app).post(`/courses/${course.id}/thumbnail`)
      .set('Authorization', auth(teacherToken)).attach('image', buffer, { filename: `file.${extension}`, contentType: mime });
    expect(response.status).toBe(200);
    expect(response.body.data.thumbnailUrl).toBe('https://cdn.test/file');
    course = await db.Course.findById(course.id);
    expect(course.thumbnailUrl).toBe('https://cdn.test/file');
  });

  test('rejects Student, other Teacher and missing Course', async () => {
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(studentToken)).attach('image', png, { filename: 'a.png', contentType: 'image/png' })).status).toBe(403);
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(otherTeacherToken)).attach('image', png, { filename: 'a.png', contentType: 'image/png' })).status).toBe(403);
    expect((await request(app).post(`/courses/${MISSING_ID}/thumbnail`).set('Authorization', auth(teacherToken)).attach('image', png, { filename: 'a.png', contentType: 'image/png' })).status).toBe(404);
  });

  test('rejects missing, invalid, spoofed and oversized image', async () => {
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(teacherToken))).status).toBe(400);
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(teacherToken)).attach('image', Buffer.from('bad'), { filename: 'a.js', contentType: 'application/javascript' })).status).toBe(400);
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(teacherToken)).attach('image', Buffer.from('fake'), { filename: 'a.png', contentType: 'image/png' })).status).toBe(400);
    const large = Buffer.alloc(5 * 1024 * 1024 + 1); large.set(png);
    expect((await request(app).post(`/courses/${course.id}/thumbnail`).set('Authorization', auth(teacherToken)).attach('image', large, { filename: 'large.png', contentType: 'image/png' })).status).toBe(413);
  });

  test('Cloudinary failure returns 502 without updating URL', async () => {
    mockUploadBuffer.mockRejectedValue({ name: 'CloudinaryError' });
    const response = await request(app).post(`/courses/${course.id}/thumbnail`)
      .set('Authorization', auth(teacherToken)).attach('image', png, { filename: 'a.png', contentType: 'image/png' });
    expect(response.status).toBe(502);
    course = await db.Course.findById(course.id);
    expect(course.thumbnailUrl).toBeUndefined();
  });
});

describe('Material file upload', () => {
  test.each([
    ['image', png, 'image/png', 'image'],
    ['pdf', pdf, 'application/pdf', 'raw']
  ])('owner uploads valid %s', async (extension, buffer, mime, resourceType) => {
    const response = await request(app).post(`/materials/${material.id}/file`)
      .set('Authorization', auth(teacherToken)).attach('file', buffer, { filename: `file.${extension}`, contentType: mime });
    expect(response.status).toBe(200);
    expect(mockUploadBuffer).toHaveBeenCalledWith(expect.any(Buffer), expect.objectContaining({ resource_type: resourceType }));
    material = await db.Material.findById(material.id);
    expect(material.fileUrl).toBe('https://cdn.test/file');
  });

  test('rejects Student, other Teacher and nonexistent Material', async () => {
    expect((await request(app).post(`/materials/${material.id}/file`).set('Authorization', auth(studentToken)).attach('file', pdf, { filename: 'a.pdf', contentType: 'application/pdf' })).status).toBe(403);
    expect((await request(app).post(`/materials/${material.id}/file`).set('Authorization', auth(otherTeacherToken)).attach('file', pdf, { filename: 'a.pdf', contentType: 'application/pdf' })).status).toBe(403);
    expect((await request(app).post(`/materials/${MISSING_ID}/file`).set('Authorization', auth(teacherToken)).attach('file', pdf, { filename: 'a.pdf', contentType: 'application/pdf' })).status).toBe(404);
  });

  test('rejects missing and invalid file', async () => {
    expect((await request(app).post(`/materials/${material.id}/file`).set('Authorization', auth(teacherToken))).status).toBe(400);
    expect((await request(app).post(`/materials/${material.id}/file`).set('Authorization', auth(teacherToken)).attach('file', Buffer.from('bad'), { filename: 'a.exe', contentType: 'application/octet-stream' })).status).toBe(400);
  });

  test('Cloudinary failure returns 502 without updating URL', async () => {
    mockUploadBuffer.mockRejectedValue({ name: 'CloudinaryError' });
    const response = await request(app).post(`/materials/${material.id}/file`)
      .set('Authorization', auth(teacherToken)).attach('file', pdf, { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(response.status).toBe(502);
    material = await db.Material.findById(material.id);
    expect(material.fileUrl).toBeUndefined();
  });
});
