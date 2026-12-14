const fs = require("fs");
const path = require("path");

const tasksFilePath = path.join(__dirname, "../data/tasks.json");

const ALLOWED_SHIFTS = ["morning", "evening", "night"];
const ALLOWED_PRIORITIES = ["low", "medium", "high", "urgent"];
const ALLOWED_STATUSES = ["pending", "in_progress", "completed", "cancelled"];

const readTasks = () => {
  const data = fs.readFileSync(tasksFilePath, "utf-8");
  return JSON.parse(data);
};

const writeTasks = (tasks) => {
  fs.writeFileSync(tasksFilePath, JSON.stringify(tasks, null, 2), "utf-8");
};

const generateOrderCode = (tasks) => {
  const maxId = tasks.length > 0 ? Math.max(...tasks.map((item) => Number(item.id) || 0)) : 0;
  return `WO-${100 + maxId + 1}`;
};

const validateTaskFields = ({ shift, priority, status }) => {
  if (shift !== undefined && !ALLOWED_SHIFTS.includes(shift)) {
    return `Geçersiz vardiya (shift). İzin verilenler: ${ALLOWED_SHIFTS.join(", ")}`;
  }
  if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
    return `Geçersiz öncelik (priority). İzin verilenler: ${ALLOWED_PRIORITIES.join(", ")}`;
  }
  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return `Geçersiz durum (status). İzin verilenler: ${ALLOWED_STATUSES.join(", ")}`;
  }
  return null;
};

const getAllTasks = (req, res) => {
  const { shift, status, zone, priority } = req.query;
  const validationError = validateTaskFields({ shift, priority, status });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  let tasks = readTasks();

  if (shift) {
    tasks = tasks.filter((item) => item.shift === shift);
  }
  if (status) {
    tasks = tasks.filter((item) => item.status === status);
  }
  if (zone) {
    tasks = tasks.filter((item) => String(item.zone).toLowerCase() === String(zone).toLowerCase());
  }
  if (priority) {
    tasks = tasks.filter((item) => item.priority === priority);
  }

  res.status(200).json(tasks);
};

const getTasksSummary = (req, res) => {
  const tasks = readTasks();

  const byStatus = {
    pending: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0
  };

  const byShift = {
    morning: 0,
    evening: 0,
    night: 0
  };

  for (const task of tasks) {
    if (byStatus[task.status] !== undefined) byStatus[task.status] += 1;
    if (byShift[task.shift] !== undefined) byShift[task.shift] += 1;
  }

  const urgentOpenOrders = tasks.filter(
    (task) => task.priority === "urgent" && task.status !== "completed" && task.status !== "cancelled"
  );

  res.status(200).json({
    totalOrders: tasks.length,
    byStatus,
    byShift,
    urgentOpenCount: urgentOpenOrders.length,
    urgentOpenOrders
  });
};

const getShiftHandover = (req, res) => {
  const { shift } = req.query;

  if (shift !== undefined && !ALLOWED_SHIFTS.includes(shift)) {
    return res.status(400).json({
      message: `Geçersiz vardiya (shift). İzin verilenler: ${ALLOWED_SHIFTS.join(", ")}`
    });
  }

  const allTasks = readTasks();
  const shiftTasks = shift ? allTasks.filter((task) => task.shift === shift) : allTasks;

  const completedOrders = shiftTasks.filter((task) => task.status === "completed");
  const handoverOrders = shiftTasks.filter(
    (task) => task.status === "pending" || task.status === "in_progress"
  );
  const urgentHandoverOrders = handoverOrders.filter((task) => task.priority === "urgent");

  const totalCount = shiftTasks.length;
  const completionRate =
    totalCount > 0 ? Number(((completedOrders.length / totalCount) * 100).toFixed(1)) : 0;

  res.status(200).json({
    shift: shift || "all",
    generatedAt: new Date().toISOString(),
    metrics: {
      totalOrders: totalCount,
      completedCount: completedOrders.length,
      handoverCount: handoverOrders.length,
      urgentHandoverCount: urgentHandoverOrders.length,
      completionRatePercent: completionRate
    },
    urgentHandoverOrders,
    handoverOrders,
    completedOrders
  });
};

const getTaskById = (req, res) => {
  const tasks = readTasks();
  const id = Number(req.params.id);
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({ message: "İş emri bulunamadı." });
  }

  res.status(200).json(task);
};

const createTask = (req, res) => {
  const { title, orderCode, shift, zone, assignedTo, priority, status } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ message: "İş emri tanımı (title) zorunludur." });
  }

  const resolvedShift = shift || "morning";
  const resolvedPriority = priority || "medium";
  const resolvedStatus = status || "pending";

  const validationError = validateTaskFields({
    shift: resolvedShift,
    priority: resolvedPriority,
    status: resolvedStatus
  });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const tasks = readTasks();
  const nextId = tasks.length > 0 ? Math.max(...tasks.map((item) => Number(item.id) || 0)) + 1 : 1;
  const nowIso = new Date().toISOString();

  const newTask = {
    id: nextId,
    orderCode: orderCode || generateOrderCode(tasks),
    title: String(title).trim(),
    shift: resolvedShift,
    zone: zone || "Genel Saha",
    assignedTo: assignedTo || "Atanmamış",
    priority: resolvedPriority,
    status: resolvedStatus,
    createdAt: nowIso,
    completedAt: resolvedStatus === "completed" ? nowIso : null
  };

  tasks.push(newTask);
  writeTasks(tasks);

  res.status(201).json(newTask);
};

const updateTask = (req, res) => {
  const { shift, priority, status } = req.body;
  const validationError = validateTaskFields({ shift, priority, status });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const tasks = readTasks();
  const id = Number(req.params.id);
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Güncellenecek iş emri bulunamadı." });
  }

  const existingTask = tasks[index];
  const nextStatus = status !== undefined ? status : existingTask.status;

  let nextCompletedAt = existingTask.completedAt;
  if (nextStatus === "completed" && existingTask.status !== "completed") {
    nextCompletedAt = new Date().toISOString();
  } else if (nextStatus !== "completed") {
    nextCompletedAt = null;
  }

  const updatedTask = {
    ...existingTask,
    ...req.body,
    id: existingTask.id,
    orderCode: existingTask.orderCode,
    createdAt: existingTask.createdAt,
    completedAt: nextCompletedAt
  };

  tasks[index] = updatedTask;
  writeTasks(tasks);

  res.status(200).json(updatedTask);
};

const deleteTask = (req, res) => {
  const tasks = readTasks();
  const id = Number(req.params.id);
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Silinecek iş emri bulunamadı." });
  }

  const deletedTask = tasks.splice(index, 1)[0];
  writeTasks(tasks);

  res.status(200).json({ message: "İş emri silindi.", deletedTask });
};

module.exports = {
  getAllTasks,
  getTasksSummary,
  getShiftHandover,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};