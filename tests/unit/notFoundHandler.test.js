const { notFoundHandler } = require("../../src/middleware/notFoundHandler");

describe("notFoundHandler middleware", () => {
  it("responds with 404 JSON", () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    notFoundHandler({}, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Route not found" });
  });
});
