'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Course extends Model {
    static associate(models) {
      Course.belongsTo(models.User, { foreignKey: 'TeacherId', as: 'Teacher' });
      Course.hasMany(models.Material, { foreignKey: 'CourseId' });
      Course.hasMany(models.Enrollment, { foreignKey: 'CourseId' });
      Course.belongsToMany(models.User, {
        through: models.Enrollment,
        foreignKey: 'CourseId',
        otherKey: 'StudentId',
        as: 'Students'
      });
      Course.hasMany(models.Chat, { foreignKey: 'CourseId' });
      Course.hasMany(models.Session, { foreignKey: 'CourseId' });
      Course.hasMany(models.Quiz, { foreignKey: 'CourseId' });
    }
  }

  Course.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Nama kelas wajib diisi' },
        notEmpty: { msg: 'Nama kelas wajib diisi' }
      }
    },
    description: { type: DataTypes.TEXT, allowNull: true },
    thumbnailUrl: { type: DataTypes.STRING, allowNull: true },
    meetingLink: { type: DataTypes.STRING, allowNull: true },
    subject: { type: DataTypes.STRING, allowNull: false, defaultValue: 'General' },
    grade: { type: DataTypes.STRING, allowNull: true },
    courseCode: { type: DataTypes.STRING, allowNull: false, unique: true },
    TeacherId: { type: DataTypes.INTEGER, allowNull: false }
  }, { sequelize, modelName: 'Course', hooks: { beforeValidate(course) { if (!course.courseCode) { const prefix=String(course.subject||'TEA').replace(/[^a-z0-9]/gi,'').slice(0,3).toUpperCase()||'TEA'; course.courseCode=`${prefix}-${Math.random().toString(36).slice(2,8).toUpperCase()}`; } } } });

  return Course;
};
