'use strict';
const router = require('express').Router();
const AdminController = require('../controllers/adminController');
const authorizationAdmin = require('../middlewares/authorizationAdmin');

router.use('/admin', authorizationAdmin);
router.get('/admin/teachers', AdminController.listTeachers);
router.post('/admin/teachers', AdminController.createTeacher);
router.get('/admin/teachers/:id', AdminController.getTeacher);
router.put('/admin/teachers/:id', AdminController.updateTeacher);
router.delete('/admin/teachers/:id', AdminController.deleteTeacher);
module.exports = router;
