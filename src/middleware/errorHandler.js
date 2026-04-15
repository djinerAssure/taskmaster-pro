const { Prisma } = require("@prisma/client");

/**
 * Express global error handler (4-arg middleware).
 * @type {import("express").ErrorRequestHandler}
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Resource not found" });
    }
  }

  const statusCode =
    typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  const message =
    statusCode === 500
      ? "Internal server error"
      : err.message || "Request failed";

  if (statusCode === 500) {
    console.error(err);
  }

  return res.status(statusCode).json({ error: message });
}

/**
 * @param {number} statusCode
 * @param {string} message
 */
function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

module.exports = { errorHandler, httpError };
