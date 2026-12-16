'use strict';

const { Course } = require('../models');
const { findByIdOrThrow, sameId } = require('../helpers/access');

async function authorizationCourseOwner(req, res, next) {
  try {
    const course = await findByIdOrThrow(Course, req.params.id || req.params.courseId);
    if (!sameId(course.teacherId, req.user.id)) throw { name: 'Forbidden' };
    req.course = course;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authorizationCourseOwner;
