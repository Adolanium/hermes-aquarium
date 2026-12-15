import path from "node:path";
import { fileURLToPath } from "node:url";
const testDir = path.dirname(fileURLToPath(import.meta.url));
export default {
  testDir,
  timeout: 120000,
  testMatch: "**/desktop.spec.ts",
  outputDir: path.resolve(testDir, "../.test/results"),
  workers: 1,
  reporter: "list",
};
