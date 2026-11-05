'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Chat extends Model {
    static associate(models) {
      Chat.belongsTo(models.User, { foreignKey: 'UserId' });
      Chat.belongsTo(models.Course, { foreignKey: 'CourseId' });
      Chat.belongsTo(models.Material, { foreignKey: 'MaterialId' });
    }
  }

  Chat.init({
    question: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Pertanyaan wajib diisi' },
        notEmpty: { msg: 'Pertanyaan wajib diisi' }
      }
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Jawaban wajib diisi' },
        notEmpty: { msg: 'Jawaban wajib diisi' }
      }
    },
    UserId: { type: DataTypes.INTEGER, allowNull: false },
    CourseId: { type: DataTypes.INTEGER, allowNull: false },
    MaterialId: { type: DataTypes.INTEGER, allowNull: true }
  }, { sequelize, modelName: 'Chat' });

  return Chat;
};
