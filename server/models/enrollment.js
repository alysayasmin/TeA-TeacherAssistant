'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Enrollment extends Model {
    static associate(models) {
      Enrollment.belongsTo(models.User, { foreignKey: 'StudentId', as: 'Student' });
      Enrollment.belongsTo(models.Course, { foreignKey: 'CourseId' });
    }
  }

  Enrollment.init({
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    StudentId: { type: DataTypes.INTEGER, allowNull: false },
    CourseId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    sequelize,
    modelName: 'Enrollment',
    indexes: [{ unique: true, fields: ['StudentId', 'CourseId'] }]
  });

  return Enrollment;
};
