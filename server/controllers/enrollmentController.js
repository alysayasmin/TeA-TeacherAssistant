'use strict';

const { Course, Enrollment, User } = require('../models');

class EnrollmentController {
  static async join(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const code = String(req.body.courseCode || '').trim().toUpperCase();
      if (!code) { const error = new Error('courseCode is required'); error.status = 400; throw error; }
      const course = await Course.findOne({ where: { courseCode: code } });
      if (!course) throw { name: 'NotFound' };
      if (await Enrollment.findOne({ where: { StudentId: req.user.id, CourseId: course.id } })) throw { name: 'StudentAlreadyEnrolled' };
      res.status(201).json(await Enrollment.create({ StudentId: req.user.id, CourseId: course.id }));
    } catch (error) { next(error); }
  }
  static async enroll(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const course = await Course.findByPk(req.params.courseId);
      if (!course) throw { name: 'NotFound' };

      const existing = await Enrollment.findOne({
        where: { StudentId: req.user.id, CourseId: course.id }
      });
      if (existing) throw { name: 'StudentAlreadyEnrolled' };

      const enrollment = await Enrollment.create({
        StudentId: req.user.id,
        CourseId: course.id
      });
      res.status(201).json(enrollment);
    } catch (error) {
      next(error);
    }
  }

  static async getStudents(req, res, next) {
    try {
      const course = await Course.findByPk(req.params.courseId);
      if (!course) throw { name: 'NotFound' };
      if (course.TeacherId !== req.user.id) throw { name: 'Forbidden' };

      const students = await User.findAll({
        attributes: ['id', 'name', 'email', 'role', 'imageUrl'],
        include: [{
          model: Course,
          as: 'EnrolledCourses',
          where: { id: course.id },
          attributes: [],
          through: { attributes: [] }
        }],
        order: [['id', 'ASC']]
      });
      res.status(200).json(students);
    } catch (error) {
      next(error);
    }
  }

  static async unenroll(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const enrollment = await Enrollment.findOne({
        where: { StudentId: req.user.id, CourseId: req.params.courseId }
      });
      if (!enrollment) throw { name: 'NotFound' };
      await enrollment.destroy();
      res.status(200).json({ message: 'Student unenrolled successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EnrollmentController;
