'use strict';

const express = require('express');
const EnrollmentController = require('../controllers/enrollmentController');
const authorizationTeacher = require('../middlewares/authorizationTeacher');

const router = express.Router();

router.post('/courses/:courseId/enroll', EnrollmentController.enroll);
router.post('/courses/join', EnrollmentController.join);
router.get(
  '/courses/:courseId/students',
  authorizationTeacher,
  EnrollmentController.getStudents
);
router.delete('/courses/:courseId/enroll', EnrollmentController.unenroll);
router.delete('/courses/:courseId/leave', EnrollmentController.unenroll);

module.exports = router;
