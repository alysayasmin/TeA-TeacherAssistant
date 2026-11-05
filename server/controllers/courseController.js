'use strict';

const { Course, Enrollment } = require('../models');
const { uploadBuffer } = require('../services/cloudinaryService');
const makeCourseCode = (subject = 'TEA', grade = '') => `${String(subject).replace(/[^a-z0-9]/gi,'').slice(0,3).toUpperCase() || 'TEA'}${String(grade).replace(/\W/g,'').slice(0,2).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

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
      await req.course.update({ thumbnailUrl: upload.secure_url });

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
      const where = req.user.role === 'Teacher'
        ? { TeacherId: req.user.id }
        : {};
      const include = req.user.role === 'Student'
        ? [{ model: Enrollment, where: { StudentId: req.user.id }, attributes: [] }]
        : [];
      const courses = await Course.findAll({ where, include, order: [['id', 'ASC']] });
      res.status(200).json(courses);
    } catch (error) {
      next(error);
    }
  }

  static async getCourse(req, res, next) {
    try {
      const course = await Course.findByPk(req.params.id);
      if (!course) throw { name: 'NotFound' };

      if (req.user.role === 'Teacher') {
        if (course.TeacherId !== req.user.id) throw { name: 'Forbidden' };
      } else {
        const enrollment = await Enrollment.findOne({
          where: { StudentId: req.user.id, CourseId: course.id }
        });
        if (!enrollment) throw { name: 'Forbidden' };
      }

      res.status(200).json(course);
    } catch (error) {
      next(error);
    }
  }

  static async createCourse(req, res, next) {
    try {
      const { name, description, subject, grade, thumbnailUrl, meetingLink } = req.body;
      let courseCode; do { courseCode = makeCourseCode(subject, grade); } while (await Course.findOne({ where: { courseCode } }));
      const course = await Course.create({
        name,
        description,
        thumbnailUrl,
        meetingLink,
        subject,
        grade,
        courseCode,
        TeacherId: req.user.id
      });
      res.status(201).json(course);
    } catch (error) {
      next(error);
    }
  }

  static async updateCourse(req, res, next) {
    try {
      const { name, description, subject, grade, thumbnailUrl, meetingLink } = req.body;
      const updates = { name, description, subject, grade, thumbnailUrl, meetingLink };
      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);
      await req.course.update(updates);
      res.status(200).json(req.course);
    } catch (error) {
      next(error);
    }
  }

  static async deleteCourse(req, res, next) {
    try {
      await req.course.destroy();
      res.status(200).json({ message: 'Course deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CourseController;
