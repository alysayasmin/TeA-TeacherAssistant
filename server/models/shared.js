'use strict';

const mongoose = require('mongoose');

const isHttpsUrl = (value) => {
  if (!value) return true;
  try {
    return new URL(value).protocol === 'https:';
  } catch (_) {
    return false;
  }
};

const serialize = (_doc, result) => {
  result.id = result._id.toString();
  delete result._id;
  delete result.__v;
  delete result.passwordHash;
  delete result.googleId;
  return result;
};

const schemaOptions = { timestamps: true, strict: 'throw', toJSON: { transform: serialize } };
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

module.exports = { isHttpsUrl, model, mongoose, schemaOptions, serialize };
