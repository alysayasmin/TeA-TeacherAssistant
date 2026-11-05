'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Session extends Model { static associate(models) { Session.belongsTo(models.Course, { foreignKey: 'CourseId' }); } }
  Session.init({ title: { type: DataTypes.STRING, allowNull: false }, description: DataTypes.TEXT, sessionDate: { type: DataTypes.DATE, allowNull: false }, CourseId: { type: DataTypes.INTEGER, allowNull: false } }, { sequelize, modelName: 'Session' });
  return Session;
};
