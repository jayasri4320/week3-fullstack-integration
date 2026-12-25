import Task from "../models/Task.js";

export async function getTasks(req, res) {
  try {
    const filter = { user: req.user._id };
    if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) { res.status(500).json({ success: false, message: "Could not fetch tasks.", error: error.message }); }
}

export async function createTask(req, res) {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: "Task title is required." });
    const task = await Task.create({ user: req.user._id, title: title.trim(), description, status, priority, dueDate: dueDate || null });
    res.status(201).json({ success: true, message: "Task created successfully.", task });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
}

export async function updateTask(req, res) {
  try {
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task updated successfully.", task });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
}

export async function deleteTask(req, res) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task deleted successfully." });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
}