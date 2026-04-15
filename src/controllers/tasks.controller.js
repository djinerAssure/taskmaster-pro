const tasksService = require("../services/tasks.service");
const { httpError } = require("../middleware/errorHandler");

/**
 * @type {import("express").RequestHandler}
 */
async function listTasks(req, res, next) {
  try {
    const { status } = req.query;
    const tasks = await tasksService.listTasks({ status });
    res.json({ data: tasks });
  } catch (err) {
    next(err);
  }
}

/**
 * @type {import("express").RequestHandler}
 */
async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;
    const task = await tasksService.getTaskById(id);
    if (!task) {
      throw httpError(404, "Task not found");
    }
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * @type {import("express").RequestHandler}
 */
async function createTask(req, res, next) {
  try {
    const task = await tasksService.createTask(req.body);
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * @type {import("express").RequestHandler}
 */
async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    const task = await tasksService.updateTask(id, req.body);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * @type {import("express").RequestHandler}
 */
async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    await tasksService.deleteTask(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
