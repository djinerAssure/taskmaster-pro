const request = require("supertest");
const { createApp } = require("../../src/app");
const { prisma } = require("../../src/lib/prisma");

const app = createApp();

beforeEach(async () => {
  await prisma.task.deleteMany({});
});

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health").expect(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe("GET /openapi.json", () => {
  it("returns OpenAPI document", async () => {
    const res = await request(app).get("/openapi.json").expect(200);
    expect(res.body.openapi).toBe("3.0.3");
    expect(res.body.paths["/api/tasks"]).toBeDefined();
  });
});

describe("GET /api-docs", () => {
  it("serves Swagger UI", async () => {
    const res = await request(app).get("/api-docs/").expect(200);
    expect(res.text).toContain("swagger");
  });
});

describe("GET /missing-route", () => {
  it("returns 404 from notFoundHandler", async () => {
    const res = await request(app).get("/missing-route").expect(404);
    expect(res.body).toEqual({ error: "Route not found" });
  });
});

describe("Tasks API", () => {
  it("POST /api/tasks creates a task with default pending status", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "T1", description: "D1" })
      .expect(201);

    expect(res.body.data).toMatchObject({
      title: "T1",
      description: "D1",
      status: "pending",
    });
    expect(res.body.data.id).toEqual(expect.any(Number));
    expect(res.body.data.createdAt).toEqual(expect.any(String));
  });

  it("POST /api/tasks accepts completed status", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Done", status: "completed" })
      .expect(201);

    expect(res.body.data.status).toBe("completed");
  });

  it("POST /api/tasks returns 400 when title is missing", async () => {
    const res = await request(app).post("/api/tasks").send({}).expect(400);
    expect(res.body.error).toBe("Validation failed");
    expect(res.body.details).toBeDefined();
  });

  it("GET /api/tasks lists tasks and supports status filter", async () => {
    await prisma.task.createMany({
      data: [
        { title: "A", status: "PENDING" },
        { title: "B", status: "COMPLETED" },
      ],
    });

    const all = await request(app).get("/api/tasks").expect(200);
    expect(all.body.data).toHaveLength(2);

    const pending = await request(app)
      .get("/api/tasks")
      .query({ status: "pending" })
      .expect(200);
    expect(pending.body.data).toHaveLength(1);
    expect(pending.body.data[0].title).toBe("A");

    const completed = await request(app)
      .get("/api/tasks")
      .query({ status: "completed" })
      .expect(200);
    expect(completed.body.data).toHaveLength(1);
    expect(completed.body.data[0].title).toBe("B");
  });

  it("GET /api/tasks returns 400 for invalid status query", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .query({ status: "invalid" })
      .expect(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("GET /api/tasks/:id returns task or 404", async () => {
    const created = await prisma.task.create({
      data: { title: "X", status: "PENDING" },
    });

    const ok = await request(app).get(`/api/tasks/${created.id}`).expect(200);
    expect(ok.body.data.id).toBe(created.id);

    await request(app).get("/api/tasks/99999").expect(404);
  });

  it("GET /api/tasks/:id returns 400 for invalid id", async () => {
    await request(app).get("/api/tasks/abc").expect(400);
  });

  it("PATCH /api/tasks/:id updates fields", async () => {
    const created = await prisma.task.create({
      data: { title: "Old", description: "Desc", status: "PENDING" },
    });

    const res = await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({ title: "New", status: "completed" })
      .expect(200);

    expect(res.body.data).toMatchObject({
      id: created.id,
      title: "New",
      status: "completed",
      description: "Desc",
    });
  });

  it("PATCH /api/tasks/:id returns 400 when body is empty", async () => {
    const created = await prisma.task.create({
      data: { title: "Only" },
    });

    await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({})
      .expect(400);
  });

  it("PATCH /api/tasks/:id returns 404 for unknown id", async () => {
    await request(app)
      .patch("/api/tasks/999999")
      .send({ title: "Nope" })
      .expect(404);
  });

  it("DELETE /api/tasks/:id returns 204 and removes task", async () => {
    const created = await prisma.task.create({ data: { title: "Del" } });

    await request(app).delete(`/api/tasks/${created.id}`).expect(204);

    const row = await prisma.task.findUnique({ where: { id: created.id } });
    expect(row).toBeNull();
  });

  it("DELETE /api/tasks/:id returns 404 for unknown id", async () => {
    await request(app).delete("/api/tasks/888888").expect(404);
  });
});
