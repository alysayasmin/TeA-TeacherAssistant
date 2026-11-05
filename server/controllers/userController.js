'use strict';

const { sequelize, User, Profile } = require('../models');
const { comparePassword } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');

const userResponse = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  imageUrl: user.imageUrl
  ,profile: user.Profile || undefined
});

class UserController {
  static async register(req, res, next) {
    try {
      const fullName = req.body.fullName || req.body.name;
      const { email, password } = req.body;
      const requestedRole = req.body.role ? String(req.body.role).toLowerCase() : 'student';

      if (!password) {
        const error = new Error('Password wajib diisi');
        error.status = 400;
        throw error;
      }

      if (!fullName || !email || !['teacher', 'student'].includes(requestedRole)) { const error = new Error('fullName, email, and a valid role are required'); error.status = 400; throw error; }
      const role = requestedRole === 'teacher' ? 'Teacher' : 'Student';
      const user = await sequelize.transaction(async transaction => {
        const created = await User.create({ name: fullName, email, password, role, authProvider: 'local' }, { transaction });
        await Profile.create({ fullName, UserId: created.id }, { transaction });
        return created;
      });

      return res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      });
    } catch (error) {
      next(error);
    }
  }

  static async googleRegister(req, res, next) {
    try {
      const payload = await UserController.verifyGoogleCredential(req.body.credential);
      const existing = await User.findOne({ where: { email: payload.email } });
      if (existing) {
        const error = new Error('Email sudah terdaftar. Silakan masuk ke akun Anda');
        error.status = 409;
        throw error;
      }
      const requestedRole = String(req.body.role || 'student').toLowerCase();
      if (!['teacher','student'].includes(requestedRole)) { const error=new Error('Role must be teacher or student');error.status=400;throw error; }
      await sequelize.transaction(async transaction=>{const user=await User.create({name:payload.name,email:payload.email,password:null,role:requestedRole==='teacher'?'Teacher':'Student',googleId:payload.sub,imageUrl:payload.picture,authProvider:'google'},{transaction});await Profile.create({fullName:payload.name,profilePicture:payload.picture,UserId:user.id},{transaction});});
      return res.status(201).json({
        message: 'Akun berhasil dibuat. Silakan masuk'
      });
    } catch (error) {
      next(UserController.normalizeGoogleError(error));
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        const error = new Error('Email dan password wajib diisi');
        error.status = 400;
        throw error;
      }

      const user = await User.findOne({ where: { email } });
      const passwordIsValid = user?.password
        ? await comparePassword(password, user.password)
        : false;

      if (!user || !passwordIsValid) {
        const error = new Error('Email atau password salah');
        error.status = 401;
        throw error;
      }

      const accessToken = signToken({ id: user.id, role: user.role });

      return res.status(200).json({
        access_token: accessToken,
        user: userResponse(user)
      });
    } catch (error) {
      next(error);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const payload = await UserController.verifyGoogleCredential(req.body.credential);
      let user = await User.findOne({ where: { email: payload.email } });
      if (!user) {
        const requestedRole=String(req.body.role||'student').toLowerCase();
        if(!['teacher','student'].includes(requestedRole)){const error=new Error('Role must be teacher or student');error.status=400;throw error;}
        user=await sequelize.transaction(async transaction=>{const created=await User.create({name:payload.name,email:payload.email,password:null,role:requestedRole==='teacher'?'Teacher':'Student',googleId:payload.sub,imageUrl:payload.picture,authProvider:'google'},{transaction});await Profile.create({fullName:payload.name,profilePicture:payload.picture,UserId:created.id},{transaction});return created;});
      }
      if (user.role === 'Admin') {
        const error = new Error('Admin hanya dapat masuk menggunakan email dan password');
        error.status = 403;
        throw error;
      }
      if (user.googleId && user.googleId !== payload.sub) {
        throw { name: 'Unauthorized', isGoogleAuth: true };
      }
      if (!user.googleId) await user.update({ googleId: payload.sub });
      return res.status(200).json({
        access_token: signToken({ id: user.id, role: user.role }),
        user: userResponse(user)
      });
    } catch (error) {
      next(UserController.normalizeGoogleError(error));
    }
  }

  static async profile(req, res, next) {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: ['id', 'name', 'email', 'role', 'imageUrl'],
        include: [{ model: Profile, as: 'Profile', required: false }]
      });

      if (!user) {
        throw { name: 'Unauthorized' };
      }

      return res.status(200).json({ user: userResponse(user) });
    } catch (error) {
      next(error);
    }
  }

  static async verifyGoogleCredential(credential) {
    if (!credential) {
      const error = new Error('Credential Google wajib diisi');
      error.status = 400;
      throw error;
    }
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) throw { name: 'Unauthorized', isGoogleAuth: true };
    return payload;
  }

  static normalizeGoogleError(error) {
    if (error.status || error.name === 'Unauthorized') return error;
    return { name: 'Unauthorized', isGoogleAuth: true };
  }
}

module.exports = UserController;
