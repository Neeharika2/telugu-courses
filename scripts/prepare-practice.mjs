// Only the static runtime files are published. Each language is fetched on first run.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

function publish(pkg, path, name = path) {
  const dest = "public/runtimes/" + name;
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync("node_modules/" + pkg + "/" + path, dest);
}
for (const file of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
]) {
  publish("pyodide", file);
}
const clang = "@live-codes/clang-wasm";
publish(clang, "dist/clang-wasm.global.js", "clang.js");
for (const path of [
  "runtime-manifest.v1.json",
  "bin/memfs.wasm.gz",
  "bin/clang.wasm.gz",
  "bin/lld.wasm.gz",
  "bin/sysroot.tar.gz",
]) {
  publish(clang, "assets/" + path, path);
}
publish(clang, "LICENSE");
publish(clang, "THIRD-PARTY-NOTICES.md");

const java = "@live-codes/java-wasm";
for (const file of [
  "worker-java.js",
  "teavm/compiler.wasm",
  "teavm/compiler.wasm-deobfuscator.wasm",
  "teavm/compile-classlib-teavm.bin",
  "teavm/runtime-classlib-teavm.bin",
]) {
  publish(java, "dist/" + file, "java/" + file);
}
publish(java, "LICENSE", "java/LICENSE");
publish(java, "THIRD-PARTY-NOTICES.md", "java/THIRD-PARTY-NOTICES.md");
