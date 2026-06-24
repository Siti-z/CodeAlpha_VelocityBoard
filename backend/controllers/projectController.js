const Project = require('../models/Project');
const User = require('../models/User'); 
const Notification = require('../models/Notification'); 
const { getIo } = require('../socket/socketHandler');   


exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({
      name,
      description,
      owner: req.user.id,
      members: [req.user.id] 
    });
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user.id })
      .populate('owner', 'name email');
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
      
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


exports.addMember = async (req, res) => {
  try {
    console.log("---> 1. Invite request received for email:", req.body.email);
    const { email } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      console.log("---> FAILED: Project not found in DB");
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log("---> 2. Project found. Owner ID:", project.owner.toString(), "| Your ID:", req.user.id);
    if (project.owner.toString() !== req.user.id) {
      console.log("---> FAILED: You are not the owner of this project");
      return res.status(403).json({ message: 'Only the project owner can invite members' });
    }

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      console.log("---> FAILED: That email has not registered an account yet");
      return res.status(404).json({ message: 'User not found. They must register first.' });
    }

    if (project.members.includes(userToAdd._id)) {
      console.log("---> FAILED: User is already in the project");
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    project.members.push(userToAdd._id);
    await project.save();
    console.log("---> 3. User successfully added to project members array");

    try {
      const newNotif = await Notification.create({
        recipient: userToAdd._id,
        sender: req.user.id,
        type: 'project_invite',
        message: `You were invited to join the project: ${project.name}`,
        projectId: project._id
      });
      console.log("---> 4. Notification saved to database");

      const io = getIo();
      io.to(userToAdd._id.toString()).emit('new_notification', newNotif);
      console.log("---> 5. Socket event emitted successfully");
    } catch (socketError) {
      console.log("---> CAUGHT ERROR IN SOCKET/NOTIFICATIONS:", socketError.message);
    }

    res.status(200).json({ 
      message: 'Member added successfully', 
      user: { _id: userToAdd._id, name: userToAdd.name, email: userToAdd.email } 
    });
    console.log("---> 6. SUCCESS RESPONSE SENT TO FRONTEND");

  } catch (error) {
    console.log("---> FATAL SERVER ERROR:", error.message);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};