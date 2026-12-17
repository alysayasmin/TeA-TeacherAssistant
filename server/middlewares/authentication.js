'use strict';

const { isValidObjectId } = require('mongoose');
const { verifyToken } = require('../helpers/jwt');
const { User } = require('../models');

async function authentication(req, res, next) {
    try {
        const { authorization } = req.headers;

        if (!authorization) {
            throw { name: 'Unauthorized' };
        }

        const parts = authorization.split(' ');
        const [type, token] = parts;

        if (parts.length !== 2 || type !== 'Bearer' || !token) {
            throw { name: 'Unauthorized' };
        }

        const payload = verifyToken(token);

        // Tokens issued by the old Postgres backend carry numeric ids.
        if (!isValidObjectId(payload.id)) {
            throw { name: 'Unauthorized' };
        }

        const user = await User.findById(payload.id);

        if (!user) {
            throw { name: 'Unauthorized' };
        }

        req.user = {
            id: user.id,
            role: user.role,
            email: user.email,
        };

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = authentication;
