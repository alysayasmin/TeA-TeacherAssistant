'use strict';

const { Course, Enrollment, Material } = require('../models');
const { generateLearningMaterial } = require('../services/geminiService');
const { uploadBuffer } = require('../services/cloudinaryService');

const ensureCourseAccess = async (courseId, user) => {
  const course = await Course.findByPk(courseId);
  if (!course) throw { name: 'NotFound' };
  if (user.role === 'Teacher') {
    if (course.TeacherId !== user.id) throw { name: 'Forbidden' };
  } else {
    const enrollment = await Enrollment.findOne({
      where: { StudentId: user.id, CourseId: course.id }
    });
    if (!enrollment) throw { name: 'Forbidden' };
  }
  return course;
};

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
      await req.material.update({ fileUrl: upload.secure_url });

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
      await ensureCourseAccess(req.params.courseId, req.user);
      const materials = await Material.findAll({
        where: { CourseId: req.params.courseId },
        order: [['id', 'ASC']]
      });
      res.status(200).json(materials);
    } catch (error) {
      next(error);
    }
  }

  static async getMaterial(req, res, next) {
    try {
      const material = await Material.findByPk(req.params.id);
      if (!material) throw { name: 'NotFound' };
      await ensureCourseAccess(material.CourseId, req.user);
      res.status(200).json(material);
    } catch (error) {
      next(error);
    }
  }

  static async createMaterial(req, res, next) {
    try {
      const course = await Course.findByPk(req.params.courseId);
      if (!course) throw { name: 'NotFound' };
      if (course.TeacherId !== req.user.id) throw { name: 'Forbidden' };
      const { title, content, fileUrl, isAiGenerated, source } = req.body;
      const material = await Material.create({
        title,
        content,
        fileUrl,
        isAiGenerated,
        source: source || (isAiGenerated ? 'ai' : 'manual'),
        CourseId: course.id
      });
      res.status(201).json(material);
    } catch (error) {
      next(error);
    }
  }

  static async updateMaterial(req, res, next) {
    try {
      const { title, content, fileUrl, isAiGenerated, source } = req.body;
      const updates = { title, content, fileUrl, isAiGenerated, source };
      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);
      await req.material.update(updates);
      res.status(200).json(req.material);
    } catch (error) {
      next(error);
    }
  }

  static async deleteMaterial(req, res, next) {
    try {
      await req.material.destroy();
      res.status(200).json({ message: 'Material deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = MaterialController;
