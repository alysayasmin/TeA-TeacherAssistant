'use strict';

const { isValidObjectId } = require('mongoose');
const { Chat, Course, Enrollment, QuizAttempt, User } = require('../models');
const { hashValidPassword } = require('../helpers/bcrypt');
const { deleteCoursesCascade } = require('../helpers/access');

const teacherResponse = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  imageUrl: user.imageUrl,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const teacher = async (id) => {
  if (!isValidObjectId(id)) return null;
  return User.findOne({ _id: id, role: 'Teacher' });
};

class AdminController {
  static async listTeachers(req, res, next) {
    try {
      const teachers = await User.find({ role: 'Teacher' }).sort({ _id: 1 });
      res.status(200).json(teachers.map(teacherResponse));
    } catch (error) { next(error); }
  }

  static async getTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      res.status(200).json(teacherResponse(user));
    } catch (error) { next(error); }
  }

  static async createTeacher(req, res, next) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        const error = new Error('Nama, email, dan password wajib diisi'); error.status = 400; throw error;
      }
      const user = await User.create({
        name,
        email,
        passwordHash: await hashValidPassword(password),
        role: 'Teacher',
        authProvider: 'local',
        profile: { fullName: name }
      });
      res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) { next(error); }
  }

  static async updateTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      const { name, email, password } = req.body;
      if (name !== undefined && name !== '') {
        user.name = name;
        user.profile.fullName = name;
      }
      if (email !== undefined && email !== '') user.email = email;
      if (password !== undefined && password !== '') {
        user.passwordHash = await hashValidPassword(password);
        user.authProvider = 'local';
      }
      await user.save();
      res.status(200).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) { next(error); }
  }

  static async deleteTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      // Matches the old ON DELETE CASCADE behaviour: a teacher's courses go with them.
      const courseIds = await Course.find({ teacherId: user._id }).distinct('_id');
      await deleteCoursesCascade(courseIds);
      await Promise.all([
        Chat.deleteMany({ userId: user._id }),
        Enrollment.deleteMany({ studentId: user._id }),
        QuizAttempt.deleteMany({ studentId: user._id })
      ]);
      await user.deleteOne();
      res.status(200).json({ message: 'Akun Guru berhasil dihapus' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;
