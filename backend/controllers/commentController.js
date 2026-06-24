const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { getIo } = require('../socket/socketHandler');

// Fetch all comments for a specific task
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email')
      .sort('createdAt'); // Oldest first
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Add a new comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Create the comment
    const newComment = await Comment.create({
      text,
      author: req.user.id,
      task: req.params.taskId
    });

    // Populate the author's name so the frontend can display it immediately
    const populatedComment = await newComment.populate('author', 'name email');

    // REAL-TIME MAGIC: Broadcast the new comment to the project room
    const io = getIo();
    io.to(task.project.toString()).emit('new_comment', populatedComment);

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};