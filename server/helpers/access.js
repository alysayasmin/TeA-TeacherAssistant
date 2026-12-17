'use strict';

const { isValidObjectId } = require('mongoose');
const { Chat, Course, Enrollment, Material, Quiz, QuizAttempt, Session } = require('../models');

const sameId = (a, b) => a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b);

// Looks up a document by id; an id that is not a valid ObjectId is treated as "not found".
async function findByIdOrThrow(Model, id, projection) {
  if (!isValidObjectId(id)) throw { name: 'NotFound' };
  const doc = await Model.findById(id, projection);
  if (!doc) throw { name: 'NotFound' };
  return doc;
}

// Teachers may access only their own courses; students only courses they are enrolled in.
async function courseAccess(courseId, user, { owner = false } = {}) {
  const course = await findByIdOrThrow(Course, courseId);
  if (user.role === 'Teacher') {
    if (!sameId(course.teacherId, user.id)) throw { name: 'Forbidden' };
  } else if (owner || user.role !== 'Student') {
    throw { name: 'Forbidden' };
  } else if (!await Enrollment.exists({ studentId: user.id, courseId: course._id })) {
    throw { name: 'Forbidden' };
  }
  return course;
}

// MongoDB has no foreign-key cascades, so related data is removed explicitly.
async function deleteCoursesCascade(courseIds) {
  if (!courseIds.length) return;
  const filter = { courseId: { $in: courseIds } };
  await Promise.all([
    Enrollment.deleteMany(filter),
    Material.deleteMany(filter),
    Chat.deleteMany(filter),
    Session.deleteMany(filter),
    Quiz.deleteMany(filter),
    QuizAttempt.deleteMany(filter)
  ]);
  await Course.deleteMany({ _id: { $in: courseIds } });
}

module.exports = { sameId, findByIdOrThrow, courseAccess, deleteCoursesCascade };
