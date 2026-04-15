const { prisma } = require("../lib/prisma");
const {
  mapApiStatusToPrisma,
  mapPrismaStatusToApi,
} = require("../validators/task.validator");

function serializeTask(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: mapPrismaStatusToApi(task.status),
    createdAt: task.createdAt.toISOString(),
  };
}

/**
 * @param {{ status?: "pending" | "completed" }} filters
 */
async function listTasks(filters = {}) {
  const where =
    filters.status != null
      ? { status: mapApiStatusToPrisma(filters.status) }
      : {};

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return tasks.map(serializeTask);
}

/**
 * @param {number} id
 */
async function getTaskById(id) {
  const task = await prisma.task.findUnique({ where: { id } });
  return task ? serializeTask(task) : null;
}

/**
 * @param {{ title: string; description?: string | null; status?: "pending" | "completed" }} data
 */
async function createTask(data) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      status: data.status
        ? mapApiStatusToPrisma(data.status)
        : undefined,
    },
  });
  return serializeTask(task);
}

/**
 * @param {number} id
 * @param {{ title?: string; description?: string | null; status?: "pending" | "completed" }} data
 */
async function updateTask(id, data) {
  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && {
        status: mapApiStatusToPrisma(data.status),
      }),
    },
  });
  return serializeTask(task);
}

/**
 * @param {number} id
 */
async function deleteTask(id) {
  await prisma.task.delete({ where: { id } });
}

module.exports = {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
