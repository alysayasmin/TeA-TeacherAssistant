'use strict';

const { Course, Material } = require('../models');

async function authorizationMaterialOwner(req, res, next) {
  try {
    const material = await Material.findByPk(req.params.id);
    if (!material) throw { name: 'NotFound' };

    const course = await Course.findByPk(material.CourseId);
    if (!course) throw { name: 'NotFound' };
    if (course.TeacherId !== req.user.id) throw { name: 'Forbidden' };

    req.course = course;
    req.material = material;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authorizationMaterialOwner;
