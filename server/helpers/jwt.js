'use strict';

const jwt = require('jsonwebtoken');

function signToken(payload) {
    const options = payload.exp === undefined
        ? { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
        : undefined;
    return jwt.sign(payload, process.env.JWT_SECRET, options);
}

function verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = {
    signToken,
    verifyToken
};
