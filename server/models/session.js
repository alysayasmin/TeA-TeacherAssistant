'use strict';

const { model, mongoose, schemaOptions } = require('./shared');

const sessionSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title wajib diisi'], trim: true, minlength: 1, maxlength: 160 },
  description: { type: String, trim: true },
  sessionDate: { type: Date, required: [true, 'sessionDate wajib diisi'] },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true }
}, { ...schemaOptions, collection: 'sessions' });

sessionSchema.index({ courseId: 1, sessionDate: 1 });

module.exports = model('MongoSession', sessionSchema);
