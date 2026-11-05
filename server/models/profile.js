'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Profile extends Model { static associate(models) { Profile.belongsTo(models.User, { foreignKey: 'UserId' }); } }
  Profile.init({
    fullName: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
    profilePicture: DataTypes.STRING,
    imagePublicId: DataTypes.STRING,
    UserId: { type: DataTypes.INTEGER, allowNull: false, unique: true }
  }, { sequelize, modelName: 'Profile' });
  return Profile;
};
