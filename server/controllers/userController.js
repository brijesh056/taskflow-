const User = require("../models/User");
const Board = require("../models/Board");
const Task = require("../models/Task");

// GET /api/users - list all members (used by team page + assignee dropdowns)
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users/invite (admin only) - adds an existing-or-new member directly
// Note: this does NOT send a real email. It's a simplified "add member" flow.
const inviteUser = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "This user is already on the team" });
    }

    // Create the account with a temporary password they should change after first login
    const tempPassword = Math.random().toString(36).slice(-8);
    user = await User.create({
      name: name || email.split("@")[0],
      email,
      password: tempPassword,
      role: "member",
    });

    res.status(201).json({
      message: `Member added. Temporary password: ${tempPassword} (share this with them securely)`,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/:id/role (admin only)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or member" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = role;
    await user.save();

    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/users/:id (admin only)
const removeUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You can't remove yourself" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.deleteOne();
    // Pull them out of any boards they were on
    await Board.updateMany({}, { $pull: { members: user._id } });

    res.json({ message: "Member removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/profile - update own name/avatar
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, avatar } = req.body;

    if (name !== undefined) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/password - change own password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/dashboard-stats
const getDashboardStats = async (req, res) => {
  try {
    const boardFilter =
      req.user.role === "admin"
        ? {}
        : { $or: [{ members: req.user._id }, { createdBy: req.user._id }] };

    const boards = await Board.find(boardFilter).select("_id title");
    const boardIds = boards.map((b) => b._id);

    const tasks = await Task.find({ board: { $in: boardIds } });
    const totalBoards = boards.length;
    const totalTasks = tasks.length;
    const completed = tasks.filter((t) => t.column === "Done").length;
    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.column !== "Done"
    ).length;
    const pending = totalTasks - completed;
    const totalMembers = await User.countDocuments({});

    // Tasks grouped by column, for the dashboard bar chart
    const columnCounts = {};
    tasks.forEach((t) => {
      columnCounts[t.column] = (columnCounts[t.column] || 0) + 1;
    });

    // 5 most recently updated tasks, for "recent activity"
    const recentTasks = await Task.find({ board: { $in: boardIds } })
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate("board", "title")
      .populate("assignedTo", "name avatar");

    res.json({
      totalBoards,
      totalTasks,
      completed,
      pending,
      overdue,
      totalMembers,
      columnCounts,
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  inviteUser,
  updateUserRole,
  removeUser,
  updateProfile,
  changePassword,
  getDashboardStats,
};
