const { Prisma } = require("@prisma/client");
const {
  errorHandler,
  httpError,
} = require("../../src/middleware/errorHandler");

function createMockRes() {
  const res = { headersSent: false };
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("httpError", () => {
  it("creates an error with statusCode", () => {
    const err = httpError(422, "Bad input");
    expect(err).toBeInstanceOf(Error);
    expect(err.message).toBe("Bad input");
    expect(err.statusCode).toBe(422);
  });
});

describe("errorHandler middleware", () => {
  const req = {};
  const baseNext = jest.fn();

  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it("returns 404 for Prisma P2025", () => {
    const err = new Prisma.PrismaClientKnownRequestError("not found", {
      code: "P2025",
      clientVersion: "test",
      meta: {},
    });
    const res = createMockRes();

    errorHandler(err, req, res, baseNext);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Resource not found" });
    expect(baseNext).not.toHaveBeenCalled();
  });

  it("uses err.statusCode and message for client errors", () => {
    const err = httpError(404, "Task not found");
    const res = createMockRes();

    errorHandler(err, req, res, baseNext);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Task not found" });
  });

  it("maps unknown errors to 500 and hides details", () => {
    const err = new Error("secret stack");
    const res = createMockRes();

    errorHandler(err, req, res, baseNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
    expect(console.error).toHaveBeenCalledWith(err);
  });

  it("delegates to next when headers already sent", () => {
    const err = new Error("late");
    const res = createMockRes();
    res.headersSent = true;
    const next = jest.fn();

    errorHandler(err, req, res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
  });
});
