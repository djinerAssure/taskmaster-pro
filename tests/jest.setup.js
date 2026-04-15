const { execSync } = require("child_process");
const path = require("path");

const rootDir = path.join(__dirname, "..");

beforeAll(() => {
  execSync("npx prisma db push --skip-generate", {
    cwd: rootDir,
    stdio: "pipe",
    env: { ...process.env },
  });
});

afterAll(async () => {
  const { prisma } = require("../src/lib/prisma");
  await prisma.$disconnect();
});
