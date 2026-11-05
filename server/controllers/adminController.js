'use strict';

const { User } = require('../models');

const attributes = ['id', 'name', 'email', 'role', 'imageUrl', 'createdAt', 'updatedAt'];
const teacher = async (id) => User.findOne({ where: { id, role: 'Teacher' }, attributes });

class AdminController {
  static async listTeachers(req, res, next) {
    try {
      res.status(200).json(await User.findAll({ where: { role: 'Teacher' }, attributes, order: [['id', 'ASC']] }));
    } catch (error) { next(error); }
  }

  static async getTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      res.status(200).json(user);
    } catch (error) { next(error); }
  }

  static async createTeacher(req, res, next) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        const error = new Error('Nama, email, dan password wajib diisi'); error.status = 400; throw error;
      }
      const user = await User.create({ name, email, password, role: 'Teacher' });
      res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) { next(error); }
  }

  static async updateTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      const updates = {};
      for (const field of ['name', 'email', 'password']) {
        if (req.body[field] !== undefined && req.body[field] !== '') updates[field] = req.body[field];
      }
      await user.update(updates);
      res.status(200).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) { next(error); }
  }

  static async deleteTeacher(req, res, next) {
    try {
      const user = await teacher(req.params.id);
      if (!user) throw { name: 'TeacherNotFound' };
      await user.destroy();
      res.status(200).json({ message: 'Akun Guru berhasil dihapus' });
    } catch (error) {
      if (error.name === 'SequelizeForeignKeyConstraintError') {
        const conflict = new Error('Akun Guru masih memiliki data terkait dan tidak dapat dihapus'); conflict.status = 409; return next(conflict);
      }
      next(error);
    }
  }
}

module.exports = AdminController;
