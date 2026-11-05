'use strict';

const express = require('express');
const UserController = require('../controllers/userController');
const authentication = require('../middlewares/authentication');
const courseRoutes = require('./courseRoutes');
const enrollmentRoutes = require('./enrollmentRoutes');
const materialRoutes = require('./materialRoutes');
const chatRoutes = require('./chatRoutes');
const adminRoutes = require('./adminRoutes');
const sessionRoutes = require('./sessionRoutes');
const quizRoutes = require('./quizRoutes');
const profileRoutes = require('./profileRoutes');
const AnalyticsController = require('../controllers/analyticsController');

const router = express.Router();

router.post('/register', UserController.register);
router.post('/register/google', UserController.googleRegister);
router.post('/login', UserController.login);
router.post('/login/google', UserController.googleLogin);
router.post('/google-login', UserController.googleLogin);
router.post('/auth/register', UserController.register);
router.post('/auth/login', UserController.login);
router.post('/auth/google', UserController.googleLogin);

router.use(authentication);

router.get('/profile', UserController.profile);
router.get('/auth/me', UserController.profile);
router.use(adminRoutes);
router.use(courseRoutes);
router.use(enrollmentRoutes);
router.use(materialRoutes);
router.use(chatRoutes);
router.use(sessionRoutes);
router.use(quizRoutes);
router.use(profileRoutes);
router.get('/courses/:courseId/analytics', AnalyticsController.get);

module.exports = router;
