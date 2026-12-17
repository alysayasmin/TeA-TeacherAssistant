'use strict';

const { isHttpsUrl, model, mongoose, schemaOptions } = require('./shared');

const profileSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
  profilePicture: { type: String, validate: { validator: isHttpsUrl, message: 'profilePicture must be an HTTPS URL' } },
  imagePublicId: { type: String, trim: true, maxlength: 255 }
}, { _id: false, strict: 'throw' });

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Nama wajib diisi'], trim: true, minlength: 1, maxlength: 120 },
  email: { type: String, required: [true, 'Email wajib diisi'], trim: true, lowercase: true, maxlength: 254, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Format email tidak valid'] },
  passwordHash: { type: String, select: false, required() { return this.authProvider === 'local'; } },
  role: { type: String, required: true, enum: { values: ['Admin', 'Teacher', 'Student'], message: 'Role harus Admin, Teacher, atau Student' }, default: 'Student' },
  googleId: { type: String, trim: true, select: false },
  imageUrl: { type: String, validate: { validator: isHttpsUrl, message: 'imageUrl must be an HTTPS URL' } },
  authProvider: { type: String, required: true, enum: ['local', 'google'], default: 'local' },
  profile: { type: profileSchema, required: true }
}, { ...schemaOptions, collection: 'users' });

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1, createdAt: -1 });

module.exports = model('MongoUser', userSchema);
