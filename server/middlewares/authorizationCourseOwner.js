'use strict';

const { Course } = require('../models');

async function authorizationCourseOwner(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id || req.params.courseId);
    if (!course) throw { name: 'NotFound' };
    if (course.TeacherId !== req.user.id) throw { name: 'Forbidden' };
    req.course = course;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authorizationCourseOwner;
