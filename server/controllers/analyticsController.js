'use strict';

const { Enrollment, Material, Quiz, QuizAttempt } = require('../models');
const { courseAccess } = require('../helpers/access');

class AnalyticsController {
  static async get(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user, { owner: true });
      const courseId = course._id;
      const [totalStudents, totalMaterials, totalQuizzes, [attempts]] = await Promise.all([
        Enrollment.countDocuments({ courseId }),
        Material.countDocuments({ courseId }),
        Quiz.countDocuments({ courseId, isCurrent: true }),
        QuizAttempt.aggregate([
          { $match: { courseId } },
          { $group: { _id: null, count: { $sum: 1 }, average: { $avg: '$score' } } }
        ])
      ]);
      res.json({
        totalStudents,
        totalMaterials,
        totalQuizzes,
        averageQuizScore: Number(attempts?.average) || 0,
        completedAttempts: Number(attempts?.count) || 0
      });
    } catch (e) { next(e); }
  }
}

module.exports = AnalyticsController;
