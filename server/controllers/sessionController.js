'use strict';

const { Session } = require('../models');
const { courseAccess, findByIdOrThrow } = require('../helpers/access');

const SESSION_FIELDS = ['title', 'description', 'sessionDate'];
const pickDefined = (source) => Object.fromEntries(
  SESSION_FIELDS.filter((key) => source[key] !== undefined).map((key) => [key, source[key]])
);

class SessionController {
  static async list(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user);
      res.json(await Session.find({ courseId: course._id }).sort({ sessionDate: 1 }));
    } catch (e) { next(e); }
  }

  static async create(req, res, next) {
    try {
      const course = await courseAccess(req.params.courseId, req.user, { owner: true });
      const { title, sessionDate } = req.body;
      if (!title || !sessionDate) {
        const e = new Error('Title and sessionDate are required');
        e.status = 400;
        throw e;
      }
      res.status(201).json(await Session.create({ ...pickDefined(req.body), courseId: course._id }));
    } catch (e) { next(e); }
  }

  static async get(req, res, next) {
    try {
      const session = await findByIdOrThrow(Session, req.params.id);
      await courseAccess(session.courseId, req.user);
      res.json(session);
    } catch (e) { next(e); }
  }

  static async update(req, res, next) {
    try {
      const session = await findByIdOrThrow(Session, req.params.id);
      await courseAccess(session.courseId, req.user, { owner: true });
      session.set(pickDefined(req.body));
      await session.save();
      res.json(session);
    } catch (e) { next(e); }
  }

  static async remove(req, res, next) {
    try {
      const session = await findByIdOrThrow(Session, req.params.id);
      await courseAccess(session.courseId, req.user, { owner: true });
      await session.deleteOne();
      res.json({ message: 'Session deleted successfully' });
    } catch (e) { next(e); }
  }
}

module.exports = SessionController;
