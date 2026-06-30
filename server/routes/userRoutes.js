const express = require("express");
const {
  getUsers,
  inviteUser,
  updateUserRole,
  removeUser,
  updateProfile,
  changePassword,
  getDashboardStats,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { restrictTo } = require("../middleware/role");

const router = express.Router();

router.use(protect);

router.get("/", getUsers);
router.get("/dashboard-stats", getDashboardStats);
router.put("/profile", updateProfile);
router.put("/password", changePassword);

router.post("/invite", restrictTo("admin"), inviteUser);
router.put("/:id/role", restrictTo("admin"), updateUserRole);
router.delete("/:id", restrictTo("admin"), removeUser);

module.exports = router;
