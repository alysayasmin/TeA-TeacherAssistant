'use strict';

const { model, mongoose, schemaOptions } = require('./shared');

const enrollmentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoUser', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true }
}, { ...schemaOptions, collection: 'enrollments' });

enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
enrollmentSchema.index({ courseId: 1, studentId: 1 });

module.exports = model('MongoEnrollment', enrollmentSchema);
