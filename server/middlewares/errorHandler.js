'use strict';

const errorHandler = (error, req, res, next) => {
  if (
    error.name === 'Unauthorized' ||
    error.name === 'JsonWebTokenError' ||
    error.name === 'TokenExpiredError'
  ) {
    return res.status(401).json({
      message: error.isGoogleAuth
        ? 'Verifikasi Google gagal. Silakan coba lagi'
        : 'Sesi login tidak valid. Silakan login kembali'
    });
  }

  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: error.errors[0].message
    });
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    const isEnrollment = error.fields?.StudentId ||
      error.constraint === 'enrollments_student_course_unique';
    const isAttempt = error.constraint === 'quiz_attempt_student_quiz_unique' ||
      (error.fields?.StudentId && error.fields?.QuizId);
    return res.status(400).json({
      message: isAttempt ? 'Quiz has already been submitted' : isEnrollment ? 'Kamu sudah terdaftar di kelas ini' : 'Email sudah terdaftar'
    });
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ message: 'Resource is still referenced by related data' });
  }

  if (error.name === 'Forbidden') {
    return res.status(403).json({
      message: 'Kamu tidak memiliki akses untuk melakukan tindakan ini'
    });
  }

  if (error.name === 'NotFound') {
    return res.status(404).json({ message: 'Data tidak ditemukan' });
  }

  if (error.name === 'TeacherNotFound') {
    return res.status(404).json({ message: 'Data Guru tidak ditemukan' });
  }

  if (error.name === 'StudentAlreadyEnrolled') {
    return res.status(400).json({ message: 'Kamu sudah terdaftar di kelas ini' });
  }

  if (error.name === 'AIServiceError') {
    return res.status(502).json({
      message: 'Layanan AI sedang tidak tersedia. Silakan coba lagi'
    });
  }

  if (error.name === 'CloudinaryError') {
    return res.status(502).json({
      message: 'Gagal mengunggah file. Silakan coba lagi'
    });
  }

  if (error.name === 'MulterError' && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      message: 'Ukuran file terlalu besar. Maksimal 5 MB'
    });
  }

  if (error.name === 'InvalidFileType') {
    return res.status(400).json({ message: 'Format file tidak didukung' });
  }

  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({
    message: 'Terjadi kesalahan pada server. Silakan coba lagi'
  });
};

module.exports = errorHandler;
