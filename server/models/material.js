'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Material extends Model {
    static associate(models) {
      Material.belongsTo(models.Course, { foreignKey: 'CourseId' });
      Material.hasMany(models.Chat, { foreignKey: 'MaterialId' });
    }
  }

  Material.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Judul materi wajib diisi' },
        notEmpty: { msg: 'Judul materi wajib diisi' }
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Isi materi wajib diisi' },
        notEmpty: { msg: 'Isi materi wajib diisi' }
      }
    },
    fileUrl: { type: DataTypes.STRING, allowNull: true },
    isAiGenerated: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    source: { type: DataTypes.STRING, allowNull: false, defaultValue: 'manual', validate: { isIn: [['manual', 'ai']] } },
    CourseId: { type: DataTypes.INTEGER, allowNull: false }
  }, { sequelize, modelName: 'Material' });

  return Material;
};
