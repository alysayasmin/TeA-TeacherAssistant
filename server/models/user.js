'use strict';
const {
  Model
} = require('sequelize');
const { hashPassword } = require('../helpers/bcrypt');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.Profile, { foreignKey: 'UserId', as: 'Profile' });
      User.hasMany(models.Course, { foreignKey: 'TeacherId' });
      User.hasMany(models.Enrollment, { foreignKey: 'StudentId' });
      User.hasMany(models.Chat, { foreignKey: 'UserId' });
      User.hasMany(models.QuizAttempt, { foreignKey: 'StudentId' });
      User.belongsToMany(models.Course, {
        through: models.Enrollment,
        foreignKey: 'StudentId',
        otherKey: 'CourseId',
        as: 'EnrolledCourses'
      });
    }
  }
  User.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Nama wajib diisi' },
        notEmpty: { msg: 'Nama wajib diisi' }
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notNull: { msg: 'Email wajib diisi' },
        notEmpty: { msg: 'Email wajib diisi' },
        isEmail: { msg: 'Format email tidak valid' }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: { args: [6, 255], msg: 'Password minimal 6 karakter' }
      }
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Role harus Admin, Teacher, atau Student' },
        notEmpty: { msg: 'Role harus Admin, Teacher, atau Student' },
        isIn: { args: [['Admin', 'Teacher', 'Student']], msg: 'Role harus Admin, Teacher, atau Student' }
      }
    },
    googleId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    authProvider: { type: DataTypes.STRING, allowNull: false, defaultValue: 'local', validate: { isIn: [['local', 'google']] } }
  }, {
    sequelize,
    modelName: 'User',
    hooks: {
      async beforeCreate(user) {
        if (user.password !== null && user.password !== undefined) {
          user.password = await hashPassword(user.password);
        }
      },
      async beforeUpdate(user) {
        if (user.changed('password') && user.password !== null && user.password !== undefined) {
          user.password = await hashPassword(user.password);
        }
      }
    }
  });
  return User;
};
