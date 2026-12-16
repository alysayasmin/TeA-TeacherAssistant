'use strict';

const { isHttpsUrl, model, mongoose, schemaOptions } = require('./shared');

const materialSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Judul materi wajib diisi'], trim: true, minlength: 1, maxlength: 200 },
  content: { type: String, required: [true, 'Isi materi wajib diisi'], trim: true, minlength: 1 },
  fileUrl: { type: String, validate: { validator: isHttpsUrl, message: 'fileUrl must be an HTTPS URL' } },
  isAiGenerated: { type: Boolean, required: true, default: false },
  source: { type: String, required: true, enum: ['manual', 'ai'], default: 'manual' },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true }
}, { ...schemaOptions, collection: 'materials' });

materialSchema.index({ courseId: 1, createdAt: 1 });

module.exports = model('MongoMaterial', materialSchema);
