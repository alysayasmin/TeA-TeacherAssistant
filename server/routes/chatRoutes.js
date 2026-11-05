'use strict';

const express = require('express');
const ChatController = require('../controllers/chatController');

const router = express.Router();

router.post('/ask-tea', ChatController.askTea);
router.get('/chats', ChatController.getChats);

module.exports = router;
