const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTaskPosition } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const Task = require('../models/Task');

router.get('/project/:projectId', protect, getTasks);
router.post('/project/:projectId', protect, createTask);
router.put('/:taskId/move', protect, updateTaskPosition);
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    
    const task = await Task.findByIdAndUpdate(
      req.params.id, 
      { status: status },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error("Error updating task status:", error);
    res.status(500).json({ message: 'Server error while moving task' });
  }
});

module.exports = router;