'use strict';

const errorHandler = require('../middlewares/errorHandler');

const invoke = (error) => {
  const res = {
    statusCode: null,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  errorHandler(error, {}, res, jest.fn());
  return res;
};

describe('central error handler', () => {
  test.each([
    [{ name: 'Unauthorized' }, 401, 'Sesi login tidak valid. Silakan login kembali'],
    [{ name: 'JsonWebTokenError' }, 401, 'Sesi login tidak valid. Silakan login kembali'],
    [{ name: 'TokenExpiredError' }, 401, 'Sesi login tidak valid. Silakan login kembali'],
    [{ name: 'Forbidden' }, 403, 'Kamu tidak memiliki akses untuk melakukan tindakan ini'],
    [{ name: 'NotFound' }, 404, 'Data tidak ditemukan'],
    [{ name: 'StudentAlreadyEnrolled' }, 400, 'Kamu sudah terdaftar di kelas ini'],
    [{ name: 'AIServiceError' }, 502, 'Layanan AI sedang tidak tersedia. Silakan coba lagi'],
    [{ name: 'CloudinaryError' }, 502, 'Gagal mengunggah file. Silakan coba lagi'],
    [{ name: 'MulterError', code: 'LIMIT_FILE_SIZE' }, 413, 'Ukuran file terlalu besar. Maksimal 5 MB'],
    [{ name: 'InvalidFileType' }, 400, 'Format file tidak didukung'],
    [{ status: 418, message: 'Custom' }, 418, 'Custom']
  ])('maps %#', (error, status, message) => {
    const res = invoke(error);
    expect(res.statusCode).toBe(status);
    expect(res.body.message).toBe(message);
  });

  test('maps Mongoose validation, cast and strict-mode errors', () => {
    expect(invoke({ name: 'ValidationError', errors: { name: { message: 'Bad field' } } }).body.message).toBe('Bad field');
    expect(invoke({ name: 'ValidationError', errors: { sessionDate: { name: 'CastError', path: 'sessionDate' } } }).body.message).toBe('Format sessionDate tidak valid');
    expect(invoke({ name: 'ValidationError', errors: {} }).body.message).toBe('Data tidak valid');
    expect(invoke({ name: 'StrictModeError' }).statusCode).toBe(400);
    expect(invoke({ name: 'CastError', path: '_id' }).statusCode).toBe(404);
    const cast = invoke({ name: 'CastError', path: 'courseId' });
    expect(cast.statusCode).toBe(400);
    expect(cast.body.message).toBe('Format courseId tidak valid');
  });

  test('maps MongoDB duplicate-key errors', () => {
    expect(invoke({ code: 11000, keyPattern: { email: 1 } }).body.message).toBe('Email sudah terdaftar');
    expect(invoke({ code: 11000, keyPattern: { studentId: 1, courseId: 1 } }).body.message).toBe('Kamu sudah terdaftar di kelas ini');
    expect(invoke({ code: 11000, keyPattern: { studentId: 1, quizId: 1 } }).body.message).toBe('Quiz has already been submitted');
    expect(invoke({ code: 11000, keyValue: { courseCode: 'X' } }).body.message).toBe('Kode kelas sudah digunakan');
    expect(invoke({ code: 11000 }).statusCode).toBe(400);
  });

  test('hides and logs unknown errors', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = invoke(new Error('secret details'));
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({
      message: 'Terjadi kesalahan pada server. Silakan coba lagi'
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
