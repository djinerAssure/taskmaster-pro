const { z } = require("zod");
const { validateRequest } = require("../../src/middleware/validateRequest");
const {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamSchema,
} = require("../../src/validators/task.validator");

function createMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("validateRequest middleware", () => {
  it("calls next and merges parsed data into req on success", () => {
    const schema = z.object({
      body: z.object({ name: z.string() }),
    });
    const mw = validateRequest(schema);
    const req = { body: { name: "Ada" }, query: {}, params: {} };
    const res = createMockRes();
    const next = jest.fn();

    mw(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(req.body).toEqual({ name: "Ada" });
  });

  it("responds 400 with Zod field errors on failure", () => {
    const schema = z.object({
      body: z.object({ age: z.number() }),
    });
    const mw = validateRequest(schema);
    const req = { body: { age: "x" }, query: {}, params: {} };
    const res = createMockRes();
    const next = jest.fn();

    mw(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: "Validation failed",
        details: expect.any(Object),
      }),
    );
  });

  it("works with createTaskSchema", () => {
    const req = { body: { title: "OK" }, query: {}, params: {} };
    const next = jest.fn();
    validateRequest(createTaskSchema)(req, createMockRes(), next);
    expect(next).toHaveBeenCalled();
    expect(req.body.title).toBe("OK");
  });

  it("works with listTasksQuerySchema", () => {
    const req = { body: {}, query: { status: "pending" }, params: {} };
    const next = jest.fn();
    validateRequest(listTasksQuerySchema)(req, createMockRes(), next);
    expect(next).toHaveBeenCalled();
    expect(req.query).toEqual({ status: "pending" });
  });

  it("coerces id in taskIdParamSchema", () => {
    const req = { body: {}, query: {}, params: { id: "12" } };
    const next = jest.fn();
    validateRequest(taskIdParamSchema)(req, createMockRes(), next);
    expect(next).toHaveBeenCalled();
    expect(req.params.id).toBe(12);
  });
});
