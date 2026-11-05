'use strict';

const express = require('express');
const CourseController = require('../controllers/courseController');
const authorizationTeacher = require('../middlewares/authorizationTeacher');
const authorizationCourseOwner = require('../middlewares/authorizationCourseOwner');
const { uploadCourseImage, validateFileSignature } = require('../middlewares/upload');

const router = express.Router();

router.get('/courses', CourseController.getCourses);
router.get('/courses/:id', CourseController.getCourse);
router.post('/courses', authorizationTeacher, CourseController.createCourse);
router.post(
  '/courses/:id/thumbnail',
  authorizationTeacher,
  authorizationCourseOwner,
  uploadCourseImage.single('image'),
  validateFileSignature,
  CourseController.uploadThumbnail
);
router.put(
  '/courses/:id',
  authorizationTeacher,
  authorizationCourseOwner,
  CourseController.updateCourse
);
router.delete(
  '/courses/:id',
  authorizationTeacher,
  authorizationCourseOwner,
  CourseController.deleteCourse
);

module.exports = router;
