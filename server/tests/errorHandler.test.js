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

  test('maps Sequelize validation and unique errors', () => {
    expect(invoke({ name: 'SequelizeValidationError', errors: [{ message: 'Bad field' }] }).body.message).toBe('Bad field');
    expect(invoke({ name: 'SequelizeUniqueConstraintError', fields: { email: 'x' } }).body.message).toBe('Email sudah terdaftar');
    expect(invoke({ name: 'SequelizeUniqueConstraintError', fields: { StudentId: 1 } }).body.message).toBe('Kamu sudah terdaftar di kelas ini');
    expect(invoke({ name: 'SequelizeUniqueConstraintError', constraint: 'enrollments_student_course_unique' }).body.message).toBe('Kamu sudah terdaftar di kelas ini');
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
