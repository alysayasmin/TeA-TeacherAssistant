'use strict';

function authorizationTeacher(req, res, next) {
    try {
        if (req.user.role !== 'Teacher') {
            throw { name: 'Forbidden' };
        }

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = authorizationTeacher;
