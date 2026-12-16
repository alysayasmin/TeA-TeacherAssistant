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

  if (error.name === 'ValidationError' && error.errors) {
    const first = Object.values(error.errors)[0];
    return res.status(400).json({
      message: first?.name === 'CastError' ? `Format ${first.path} tidak valid` : first?.message || 'Data tidak valid'
    });
  }

  if (error.name === 'StrictModeError') {
    return res.status(400).json({ message: 'Data berisi field yang tidak dikenali' });
  }

  if (error.name === 'CastError') {
    if (error.path === '_id') return res.status(404).json({ message: 'Data tidak ditemukan' });
    return res.status(400).json({ message: `Format ${error.path} tidak valid` });
  }

  if (error.code === 11000) {
    const keys = Object.keys(error.keyPattern || error.keyValue || {});
    const isAttempt = keys.includes('studentId') && keys.includes('quizId');
    const isEnrollment = keys.includes('studentId') && keys.includes('courseId');
    return res.status(400).json({
      message: isAttempt
        ? 'Quiz has already been submitted'
        : isEnrollment
          ? 'Kamu sudah terdaftar di kelas ini'
          : keys.includes('courseCode')
            ? 'Kode kelas sudah digunakan'
            : 'Email sudah terdaftar'
    });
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
