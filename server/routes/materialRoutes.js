'use strict';

const express = require('express');
const MaterialController = require('../controllers/materialController');
const authorizationTeacher = require('../middlewares/authorizationTeacher');
const authorizationCourseOwner = require('../middlewares/authorizationCourseOwner');
const authorizationMaterialOwner = require('../middlewares/authorizationMaterialOwner');
const { uploadMaterialFile, validateFileSignature } = require('../middlewares/upload');

const router = express.Router();

router.get('/courses/:courseId/materials', MaterialController.getMaterials);
router.post(
  '/courses/:courseId/generate-material',
  authorizationTeacher,
  authorizationCourseOwner,
  MaterialController.generateMaterial
);
router.post(
  '/courses/:courseId/materials',
  authorizationTeacher,
  MaterialController.createMaterial
);
router.post('/courses/:courseId/materials/generate', authorizationTeacher, authorizationCourseOwner, MaterialController.generateMaterial);
router.get('/materials/:id', MaterialController.getMaterial);
router.post(
  '/materials/:id/file',
  authorizationTeacher,
  authorizationMaterialOwner,
  uploadMaterialFile.single('file'),
  validateFileSignature,
  MaterialController.uploadFile
);
router.put('/materials/:id', authorizationTeacher, authorizationMaterialOwner, MaterialController.updateMaterial);
router.delete('/materials/:id', authorizationTeacher, authorizationMaterialOwner, MaterialController.deleteMaterial);

module.exports = router;
