const { Router } = require("express");
const tasksController = require("../controllers/tasks.controller");
const { validateRequest } = require("../middleware/validateRequest");
const {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  listTasksQuerySchema,
} = require("../validators/task.validator");

const router = Router();

router.get(
  "/",
  validateRequest(listTasksQuerySchema),
  tasksController.listTasks,
);

router.get(
  "/:id",
  validateRequest(taskIdParamSchema),
  tasksController.getTaskById,
);

router.post(
  "/",
  validateRequest(createTaskSchema),
  tasksController.createTask,
);

router.patch(
  "/:id",
  validateRequest(updateTaskSchema),
  tasksController.updateTask,
);

router.delete(
  "/:id",
  validateRequest(taskIdParamSchema),
  tasksController.deleteTask,
);

module.exports = { tasksRouter: router };
