const { prisma } = require("../../src/lib/prisma");
const tasksService = require("../../src/services/tasks.service");

beforeEach(async () => {
  await prisma.task.deleteMany({});
});

describe("tasks.service", () => {
  describe("listTasks", () => {
    it("returns empty array when there are no tasks", async () => {
      const tasks = await tasksService.listTasks();
      expect(tasks).toEqual([]);
    });

    it("returns all tasks ordered by createdAt desc", async () => {
      const a = await prisma.task.create({
        data: { title: "First", status: "PENDING" },
      });
      await new Promise((r) => setTimeout(r, 5));
      const b = await prisma.task.create({
        data: { title: "Second", status: "PENDING" },
      });

      const tasks = await tasksService.listTasks();
      expect(tasks.map((t) => t.id)).toEqual([b.id, a.id]);
    });

    it("filters by pending", async () => {
      await prisma.task.createMany({
        data: [
          { title: "P", status: "PENDING" },
          { title: "C", status: "COMPLETED" },
        ],
      });

      const tasks = await tasksService.listTasks({ status: "pending" });
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe("P");
      expect(tasks[0].status).toBe("pending");
    });

    it("filters by completed", async () => {
      await prisma.task.createMany({
        data: [
          { title: "P", status: "PENDING" },
          { title: "C", status: "COMPLETED" },
        ],
      });

      const tasks = await tasksService.listTasks({ status: "completed" });
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe("C");
    });
  });

  describe("getTaskById", () => {
    it("returns null when task does not exist", async () => {
      await expect(tasksService.getTaskById(999999)).resolves.toBeNull();
    });

    it("returns serialized task when found", async () => {
      const row = await prisma.task.create({
        data: { title: "One", description: "D", status: "COMPLETED" },
      });

      const task = await tasksService.getTaskById(row.id);
      expect(task).toEqual({
        id: row.id,
        title: "One",
        description: "D",
        status: "completed",
        createdAt: row.createdAt.toISOString(),
      });
    });
  });

  describe("createTask", () => {
    it("creates task with default pending", async () => {
      const task = await tasksService.createTask({ title: "New" });
      expect(task.status).toBe("pending");
      expect(task.description).toBeNull();

      const row = await prisma.task.findUnique({ where: { id: task.id } });
      expect(row?.status).toBe("PENDING");
    });

    it("persists optional fields", async () => {
      const task = await tasksService.createTask({
        title: "T",
        description: "Desc",
        status: "completed",
      });
      expect(task).toMatchObject({
        title: "T",
        description: "Desc",
        status: "completed",
      });
    });
  });

  describe("updateTask", () => {
    it("updates only provided fields", async () => {
      const row = await prisma.task.create({
        data: { title: "A", description: "B", status: "PENDING" },
      });

      const task = await tasksService.updateTask(row.id, {
        status: "completed",
      });
      expect(task).toMatchObject({
        id: row.id,
        title: "A",
        description: "B",
        status: "completed",
      });
    });
  });

  describe("deleteTask", () => {
    it("removes the task", async () => {
      const row = await prisma.task.create({ data: { title: "X" } });
      await tasksService.deleteTask(row.id);
      await expect(
        prisma.task.findUnique({ where: { id: row.id } }),
      ).resolves.toBeNull();
    });
  });
});
