'use strict';

const { Chat, Course, Material } = require('../models');
const { courseAccess, findByIdOrThrow, sameId } = require('../helpers/access');
const { generateLearningMaterial } = require('../services/geminiService');
const { uploadBuffer } = require('../services/cloudinaryService');

const MATERIAL_FIELDS = ['title', 'content', 'fileUrl', 'isAiGenerated', 'source'];
const pickDefined = (source) => Object.fromEntries(
  MATERIAL_FIELDS.filter((key) => source[key] !== undefined).map((key) => [key, source[key]])
);

class MaterialController {
  static async uploadFile(req, res, next) {
    try {
      if (!req.file) {
        const error = new Error('File materi wajib dipilih');
        error.status = 400;
        throw error;
      }

      const upload = await uploadBuffer(req.file.buffer, {
        folder: 'tea/materials',
        resource_type: req.file.mimetype === 'application/pdf' ? 'raw' : 'image'
      });
      req.material.fileUrl = upload.secure_url;
      await req.material.save();

      res.status(200).json({
        data: {
          id: req.material.id,
          fileUrl: req.material.fileUrl
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateMaterial(req, res, next) {
    try {
      const { topic, grade, duration, difficulty, additionalInstructions } = req.body;
      if (!topic || !String(topic).trim()) {
        const error = new Error('Topik materi wajib diisi');
        error.status = 400;
        throw error;
      }

      const draft = await generateLearningMaterial({
        course: req.course,
        topic: String(topic).trim(),
        grade,
        duration,
        difficulty,
        additionalInstructions
      });

      res.status(200).json({
        data: {
          ...draft,
          isAiGenerated: true,
          source: 'ai'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMaterials(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user);
      const materials = await Material.find({ courseId: course._id }).sort({ _id: 1 });
      res.status(200).json(materials);
    } catch (error) {
      next(error);
    }
  }

  static async getMaterial(req, res, next) {
    try {
      const material = await findByIdOrThrow(Material, req.params.id);
      await courseAccess(material.courseId, req.user);
      res.status(200).json(material);
    } catch (error) {
      next(error);
    }
  }

  static async createMaterial(req, res, next) {
    try {
      const course = await findByIdOrThrow(Course, req.params.courseId);
      if (!sameId(course.teacherId, req.user.id)) throw { name: 'Forbidden' };
      const fields = pickDefined(req.body);
      const material = await Material.create({
        ...fields,
        source: fields.source || (fields.isAiGenerated ? 'ai' : 'manual'),
        courseId: course._id
      });
      res.status(201).json(material);
    } catch (error) {
      next(error);
    }
  }

  static async updateMaterial(req, res, next) {
    try {
      req.material.set(pickDefined(req.body));
      await req.material.save();
      res.status(200).json(req.material);
    } catch (error) {
      next(error);
    }
  }

  static async deleteMaterial(req, res, next) {
    try {
      // Old schema: chats keep their history with MaterialId set to NULL.
      await Chat.updateMany({ materialId: req.material._id }, { $set: { materialId: null } });
      await req.material.deleteOne();
      res.status(200).json({ message: 'Material deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = MaterialController;
