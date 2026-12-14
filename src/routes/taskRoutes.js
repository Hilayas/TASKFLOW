const express = require("express");
const router = express.Router();
const {
  getAllTasks,
  getTasksSummary,
  getShiftHandover,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

router.get("/", getAllTasks);
router.get("/summary", getTasksSummary);
router.get("/handover", getShiftHandover);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
