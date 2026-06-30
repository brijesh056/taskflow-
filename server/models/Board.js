const mongoose = require("mongoose");

const DEFAULT_COLUMNS = ["Backlog", "Todo", "In Progress", "Review", "Done"];

const boardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    columns: { type: [String], default: DEFAULT_COLUMNS },
  },
  { timestamps: true }
);

boardSchema.statics.DEFAULT_COLUMNS = DEFAULT_COLUMNS;

module.exports = mongoose.model("Board", boardSchema);
