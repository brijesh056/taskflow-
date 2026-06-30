const Task = require("../models/Task");
const Board = require("../models/Board");

// GET /api/tasks?board=<boardId>
const getTasks = async (req, res) => {
  try {
    const { board } = req.query;
    if (!board) return res.status(400).json({ message: "board query param is required" });

    const tasks = await Task.find({ board })
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email")
      .populate("comments.user", "name email avatar")
      .sort({ order: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo, board, column, labels } = req.body;

    if (!title || !board || !column) {
      return res.status(400).json({ message: "title, board and column are required" });
    }

    const boardDoc = await Board.findById(board);
    if (!boardDoc) return res.status(404).json({ message: "Board not found" });

    const taskCountInColumn = await Task.countDocuments({ board, column });

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo: assignedTo || null,
      board,
      column,
      order: taskCountInColumn,
      labels,
      createdBy: req.user._id,
    });

    const populated = await Task.findById(task._id)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email");

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/tasks/:id  - also handles drag-and-drop column/order updates
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const editableFields = [
      "title",
      "description",
      "priority",
      "dueDate",
      "assignedTo",
      "column",
      "order",
      "labels",
    ];
    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();

    const populated = await Task.findById(task._id)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email")
      .populate("comments.user", "name email avatar");

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/tasks/:id/comments
const addComment = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Comment message is required" });

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.comments.push({ user: req.user._id, message });
    await task.save();

    const populated = await Task.findById(task._id).populate("comments.user", "name email avatar");
    res.status(201).json(populated.comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, addComment };
