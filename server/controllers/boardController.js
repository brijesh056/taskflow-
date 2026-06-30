const Board = require("../models/Board");
const Task = require("../models/Task");
const User = require("../models/User");

// GET /api/boards - all boards the logged-in user belongs to (or all, if admin)
const getBoards = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { $or: [{ members: req.user._id }, { createdBy: req.user._id }] };

    const boards = await Board.find(filter)
      .populate("members", "name email avatar")
      .populate("createdBy", "name email")
      .sort({ updatedAt: -1 });

    // Attach a quick task count + progress % per board for the board cards
    const boardsWithStats = await Promise.all(
      boards.map(async (board) => {
        const tasks = await Task.find({ board: board._id });
        const total = tasks.length;
        const done = tasks.filter((t) => t.column === "Done").length;
        const progress = total === 0 ? 0 : Math.round((done / total) * 100);
        return {
          ...board.toObject(),
          taskCount: total,
          progress,
        };
      })
    );

    res.json(boardsWithStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/boards/:id
const getBoardById = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate("members", "name email avatar role")
      .populate("createdBy", "name email");

    if (!board) return res.status(404).json({ message: "Board not found" });

    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/boards (admin only)
const createBoard = async (req, res) => {
  try {
    const { title, description, memberEmails } = req.body;
    if (!title) return res.status(400).json({ message: "Board title is required" });

    let memberIds = [];
    if (Array.isArray(memberEmails) && memberEmails.length > 0) {
      const foundUsers = await User.find({ email: { $in: memberEmails } });
      memberIds = foundUsers.map((u) => u._id);
    }

    const board = await Board.create({
      title,
      description,
      createdBy: req.user._id,
      members: [req.user._id, ...memberIds],
    });

    const populated = await board.populate("members", "name email avatar");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/boards/:id
const updateBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: "Board not found" });

    const { title, description, memberEmails } = req.body;
    if (title !== undefined) board.title = title;
    if (description !== undefined) board.description = description;

    if (Array.isArray(memberEmails)) {
      const foundUsers = await User.find({ email: { $in: memberEmails } });
      const memberIds = foundUsers.map((u) => u._id);
      board.members = [...new Set([board.createdBy.toString(), ...memberIds.map(String)])];
    }

    await board.save();
    const populated = await board.populate("members", "name email avatar");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/boards/:id (admin only)
const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: "Board not found" });

    await Task.deleteMany({ board: board._id });
    await board.deleteOne();

    res.json({ message: "Board deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBoards, getBoardById, createBoard, updateBoard, deleteBoard };
