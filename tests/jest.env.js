const path = require("path");

process.env.NODE_ENV = "test";
process.env.PORT = "0";
process.env.DATABASE_URL =
  "file:" + path.join(__dirname, "test.db").replace(/\\/g, "/");
