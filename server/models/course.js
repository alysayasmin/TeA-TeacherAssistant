'use strict';

const { isHttpsUrl, model, mongoose, schemaOptions } = require('./shared');

const courseSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Nama kelas wajib diisi'], trim: true, minlength: 1, maxlength: 160 },
  description: { type: String, trim: true },
  thumbnailUrl: { type: String, validate: { validator: isHttpsUrl, message: 'thumbnailUrl must be an HTTPS URL' } },
  meetingLink: { type: String, validate: { validator: isHttpsUrl, message: 'meetingLink must be an HTTPS URL' } },
  subject: { type: String, required: true, trim: true, minlength: 1, maxlength: 80, default: 'General' },
  grade: { type: String, trim: true, maxlength: 40 },
  courseCode: { type: String, required: true, trim: true, uppercase: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoUser', required: true }
}, { ...schemaOptions, collection: 'courses' });

// Same fallback the Sequelize model had: generate a code when none was supplied.
courseSchema.pre('validate', function setCourseCode(next) {
  if (!this.courseCode) {
    const prefix = String(this.subject || 'TEA').replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase() || 'TEA';
    this.courseCode = `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }
  next();
});

courseSchema.index({ courseCode: 1 }, { unique: true });
courseSchema.index({ teacherId: 1, createdAt: -1 });
courseSchema.index({ teacherId: 1, name: 1 });

module.exports = model('MongoCourse', courseSchema);
