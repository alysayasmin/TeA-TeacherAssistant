'use strict';

const { isValidObjectId } = require('mongoose');
const { Course, Enrollment, User } = require('../models');
const { findByIdOrThrow, sameId } = require('../helpers/access');

const enrollStudent = async (studentId, course) => {
  if (await Enrollment.exists({ studentId, courseId: course._id })) throw { name: 'StudentAlreadyEnrolled' };
  return Enrollment.create({ studentId, courseId: course._id });
};

class EnrollmentController {
  static async join(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const code = String(req.body.courseCode || '').trim().toUpperCase();
      if (!code) { const error = new Error('courseCode is required'); error.status = 400; throw error; }
      const course = await Course.findOne({ courseCode: code });
      if (!course) throw { name: 'NotFound' };
      res.status(201).json(await enrollStudent(req.user.id, course));
    } catch (error) { next(error); }
  }

  static async enroll(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const course = await findByIdOrThrow(Course, req.params.courseId);
      res.status(201).json(await enrollStudent(req.user.id, course));
    } catch (error) {
      next(error);
    }
  }

  static async getStudents(req, res, next) {
    try {
      const course = await findByIdOrThrow(Course, req.params.courseId);
      if (!sameId(course.teacherId, req.user.id)) throw { name: 'Forbidden' };

      const studentIds = await Enrollment.find({ courseId: course._id }).distinct('studentId');
      const students = await User.find({ _id: { $in: studentIds } }).sort({ _id: 1 });
      res.status(200).json(students.map((student) => ({
        id: student.id,
        name: student.name,
        email: student.email,
        role: student.role,
        imageUrl: student.imageUrl
      })));
    } catch (error) {
      next(error);
    }
  }

  static async unenroll(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      if (!isValidObjectId(req.params.courseId)) throw { name: 'NotFound' };
      const enrollment = await Enrollment.findOneAndDelete({
        studentId: req.user.id,
        courseId: req.params.courseId
      });
      if (!enrollment) throw { name: 'NotFound' };
      res.status(200).json({ message: 'Student unenrolled successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EnrollmentController;
