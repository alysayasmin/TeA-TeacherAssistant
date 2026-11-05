'use strict';

const { Chat, Course, Enrollment, Material } = require('../models');
const { askTea } = require('../services/geminiService');

class ChatController {
  static async askTea(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const { courseId, materialId, question, action } = req.body;
      if (typeof question !== 'string' || !question.trim()) {
        const error = new Error('Pertanyaan wajib diisi');
        error.status = 400;
        throw error;
      }

      if (action && !['normal', 'explain', 'example', 'quiz'].includes(action)) {
        const error = new Error('Pilihan tindakan tidak valid');
        error.status = 400;
        throw error;
      }

      const course = await Course.findByPk(courseId);
      if (!course) throw { name: 'NotFound' };
      const enrollment = await Enrollment.findOne({
        where: { StudentId: req.user.id, CourseId: course.id }
      });
      if (!enrollment) throw { name: 'Forbidden' };

      let material = null;
      if (materialId !== null && materialId !== undefined) {
        material = await Material.findOne({ where: { id: materialId, CourseId: course.id } });
        if (!material) throw { name: 'NotFound' };
      }

      const answer = await askTea({ course, material, question: question.trim(), action });
      const chat = await Chat.create({
        question: question.trim(),
        answer,
        UserId: req.user.id,
        CourseId: course.id,
        MaterialId: material?.id || null
      });

      res.status(200).json({
        data: {
          id: chat.id,
          question: chat.question,
          answer: chat.answer,
          courseId: chat.CourseId,
          materialId: chat.MaterialId,
          createdAt: chat.createdAt
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getChats(req, res, next) {
    try {
      if (req.user.role !== 'Student') throw { name: 'Forbidden' };
      const chats = await Chat.findAll({
        where: { UserId: req.user.id },
        include: [
          { model: Course, attributes: ['id', 'name'] },
          { model: Material, attributes: ['id', 'title'], required: false }
        ],
        order: [['createdAt', 'DESC']]
      });
      res.status(200).json(chats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ChatController;
