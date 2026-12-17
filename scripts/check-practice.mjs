// Run after building. A protected preview can use Vercel's automation bypass.
import { readFile, readdir } from "node:fs/promises";

const origin = new URL(process.argv[2] ?? "http://localhost:3000");
const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const paths = ["/practice-worker.js"];
for (const entry of await readdir("public/runtimes", { recursive: true, withFileTypes: true })) {
  if (entry.isFile()) paths.push(entry.parentPath.slice("public".length) + "/" + entry.name);
}
if (paths.length === 1) throw new Error("Generate practice runtimes before checking the deployment");

for (const path of paths) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    headers: secret ? { "x-vercel-protection-bypass": secret } : {},
  });
  if (response.status !== 200) throw new Error(path + " returned " + response.status);
  const expected = await readFile("public" + path);
  if (!expected.equals(Buffer.from(await response.arrayBuffer()))) {
    throw new Error(path + " differs from the local build");
  }
  console.log("200", path);
}
