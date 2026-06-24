const Task = require('../models/Task');
const Project = require('../models/Project');
const { getIo } = require('../socket/socketHandler');

// Get all tasks for a specific project
exports.getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    // Fetch tasks and sort them by their drag-and-drop position
    const tasks = await Task.find({ project: projectId }).sort('position');
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority } = req.body;

    // Find how many tasks are currently in the "To Do" list to set the new position at the bottom
    const taskCount = await Task.countDocuments({ project: projectId, status: 'To Do' });

    const newTask = await Task.create({
      title,
      description,
      priority,
      project: projectId,
      createdBy: req.user.id,
      status: 'To Do',
      position: taskCount
    });

    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Update task status and position (Triggered on Drag & Drop)
exports.updateTaskPosition = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status, position } = req.body;

    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { status, position },
      { new: true }
    );

    // REAL-TIME MAGIC: Broadcast the change to anyone in this project's "room"
    const io = getIo();
    io.to(updatedTask.project.toString()).emit('task_moved', updatedTask);
    
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};