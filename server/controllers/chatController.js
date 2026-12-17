'use strict';

const { isValidObjectId } = require('mongoose');
const { Chat, Material } = require('../models');
const { courseAccess } = require('../helpers/access');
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

      const course = await courseAccess(courseId, req.user);

      let material = null;
      if (materialId !== null && materialId !== undefined && materialId !== '') {
        if (!isValidObjectId(materialId)) throw { name: 'NotFound' };
        material = await Material.findOne({ _id: materialId, courseId: course._id });
        if (!material) throw { name: 'NotFound' };
      }

      const answer = await askTea({ course, material, question: question.trim(), action });
      const chat = await Chat.create({
        question: question.trim(),
        answer,
        userId: req.user.id,
        courseId: course._id,
        materialId: material?._id || null
      });

      res.status(200).json({
        data: {
          id: chat.id,
          question: chat.question,
          answer: chat.answer,
          courseId: chat.courseId,
          materialId: chat.materialId,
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
      const chats = await Chat.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .populate('courseId', 'name')
        .populate('materialId', 'title');
      // The client reads chat.Course.name and chat.Material.title.
      res.status(200).json(chats.map((chat) => {
        const course = chat.courseId;
        const material = chat.materialId;
        return {
          id: chat.id,
          question: chat.question,
          answer: chat.answer,
          userId: chat.userId,
          courseId: course?._id ?? course,
          materialId: material?._id ?? material,
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt,
          Course: course?.name !== undefined ? { id: course.id, name: course.name } : null,
          Material: material?.title !== undefined ? { id: material.id, title: material.title } : null
        };
      }));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ChatController;
