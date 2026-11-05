'use strict';
const { Course, Enrollment }=require('../models');
async function courseAccess(courseId,user,{owner=false}={}){const course=await Course.findByPk(courseId);if(!course)throw{name:'NotFound'};if(user.role==='Teacher'){if(course.TeacherId!==user.id)throw{name:'Forbidden'};}else if(owner||user.role!=='Student')throw{name:'Forbidden'};else if(!await Enrollment.findOne({where:{StudentId:user.id,CourseId:course.id}}))throw{name:'Forbidden'};return course;}
module.exports={courseAccess};
