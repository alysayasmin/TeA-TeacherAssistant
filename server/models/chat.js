'use strict';

const { model, mongoose, schemaOptions } = require('./shared');

const chatSchema = new mongoose.Schema({
  question: { type: String, required: [true, 'Pertanyaan wajib diisi'], trim: true, minlength: 1 },
  answer: { type: String, required: [true, 'Jawaban wajib diisi'], trim: true, minlength: 1 },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoUser', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoCourse', required: true },
  materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'MongoMaterial', default: null }
}, { ...schemaOptions, collection: 'chats' });

chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ courseId: 1, userId: 1, createdAt: -1 });

module.exports = model('MongoChat', chatSchema);
