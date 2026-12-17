'use strict';

const { Course, Material } = require('../models');
const { findByIdOrThrow, sameId } = require('../helpers/access');

async function authorizationMaterialOwner(req, res, next) {
  try {
    const material = await findByIdOrThrow(Material, req.params.id);
    const course = await findByIdOrThrow(Course, material.courseId);
    if (!sameId(course.teacherId, req.user.id)) throw { name: 'Forbidden' };

    req.course = course;
    req.material = material;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authorizationMaterialOwner;
