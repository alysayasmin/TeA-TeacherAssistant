'use strict';

module.exports = function authorizationAdmin(req, res, next) {
  if (req.user.role !== 'Admin') {
    const error = new Error('Hanya Admin yang dapat mengakses fitur ini');
    error.status = 403;
    return next(error);
  }
  next();
};
