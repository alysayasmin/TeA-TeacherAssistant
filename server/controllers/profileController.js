'use strict';

const { User } = require('../models');
const { uploadBuffer } = require('../services/cloudinaryService');

const loadUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw { name: 'Unauthorized' };
  return user;
};

class ProfileController {
  static async get(req, res, next) {
    try {
      const user = await loadUser(req.user.id);
      res.json({ user: { id: user.id, email: user.email, role: user.role, profile: user.profile.toJSON() } });
    } catch (e) { next(e); }
  }

  static async update(req, res, next) {
    try {
      const fullName = String(req.body.fullName || '').trim();
      if (!fullName) {
        const e = new Error('fullName is required');
        e.status = 400;
        throw e;
      }
      const user = await loadUser(req.user.id);
      user.name = fullName;
      user.profile.fullName = fullName;
      if (req.body.profilePicture !== undefined && req.body.profilePicture !== null) {
        user.profile.profilePicture = req.body.profilePicture;
      }
      await user.save();
      res.json(user.profile.toJSON());
    } catch (e) { next(e); }
  }

  static async image(req, res, next) {
    try {
      if (!req.file) {
        const e = new Error('Profile image is required');
        e.status = 400;
        throw e;
      }
      const out = await uploadBuffer(req.file.buffer, { folder: 'tea/profiles', resource_type: 'image' });
      const user = await loadUser(req.user.id);
      user.profile.profilePicture = out.secure_url;
      user.profile.imagePublicId = out.public_id;
      user.imageUrl = out.secure_url;
      await user.save();
      res.json({ data: { profilePicture: user.profile.profilePicture } });
    } catch (e) { next(e); }
  }
}

module.exports = ProfileController;
