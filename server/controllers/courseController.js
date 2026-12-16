'use strict';

const { Course, Enrollment } = require('../models');
const { courseAccess, deleteCoursesCascade } = require('../helpers/access');
const { uploadBuffer } = require('../services/cloudinaryService');
const makeCourseCode = (subject = 'TEA', grade = '') => `${String(subject).replace(/[^a-z0-9]/gi,'').slice(0,3).toUpperCase() || 'TEA'}${String(grade).replace(/\W/g,'').slice(0,2).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

const pickDefined = (source, keys) => Object.fromEntries(
  keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]])
);
const COURSE_FIELDS = ['name', 'description', 'subject', 'grade', 'thumbnailUrl', 'meetingLink'];

class CourseController {
  static async uploadThumbnail(req, res, next) {
    try {
      if (!req.file) {
        const error = new Error('Gambar thumbnail wajib dipilih');
        error.status = 400;
        throw error;
      }

      const upload = await uploadBuffer(req.file.buffer, {
        folder: 'tea/courses',
        resource_type: 'image'
      });
      req.course.thumbnailUrl = upload.secure_url;
      await req.course.save();

      res.status(200).json({
        data: {
          id: req.course.id,
          thumbnailUrl: req.course.thumbnailUrl
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourses(req, res, next) {
    try {
      let filter = {};
      if (req.user.role === 'Teacher') {
        filter = { teacherId: req.user.id };
      } else if (req.user.role === 'Student') {
        const courseIds = await Enrollment.find({ studentId: req.user.id }).distinct('courseId');
        filter = { _id: { $in: courseIds } };
      }
      const courses = await Course.find(filter).sort({ _id: 1 });
      res.status(200).json(courses);
    } catch (error) {
      next(error);
    }
  }

  static async getCourse(req, res, next) {
    try {
      const course = await courseAccess(req.params.id, req.user);
      res.status(200).json(course);
    } catch (error) {
      next(error);
    }
  }

  static async createCourse(req, res, next) {
    try {
      const { subject, grade } = req.body;
      let courseCode; do { courseCode = makeCourseCode(subject, grade); } while (await Course.exists({ courseCode }));
      const course = await Course.create({
        ...pickDefined(req.body, COURSE_FIELDS),
        courseCode,
        teacherId: req.user.id
      });
      res.status(201).json(course);
    } catch (error) {
      next(error);
    }
  }

  static async updateCourse(req, res, next) {
    try {
      req.course.set(pickDefined(req.body, COURSE_FIELDS));
      await req.course.save();
      res.status(200).json(req.course);
    } catch (error) {
      next(error);
    }
  }

  static async deleteCourse(req, res, next) {
    try {
      await deleteCoursesCascade([req.course._id]);
      res.status(200).json({ message: 'Course deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CourseController;
