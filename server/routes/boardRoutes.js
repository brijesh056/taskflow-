const express = require("express");
const {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
} = require("../controllers/boardController");
const { protect } = require("../middleware/auth");
const { restrictTo } = require("../middleware/role");

const router = express.Router();

router.use(protect);

router.route("/").get(getBoards).post(restrictTo("admin"), createBoard);
router
  .route("/:id")
  .get(getBoardById)
  .put(updateBoard)
  .delete(restrictTo("admin"), deleteBoard);

module.exports = router;
