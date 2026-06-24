const express = require('express');
const router = express.Router();
const { getComments, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/task/:taskId', protect, getComments);
router.post('/task/:taskId', protect, addComment);

module.exports = router;