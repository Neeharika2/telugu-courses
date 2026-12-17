/* This script is appended to the chosen runtime in a disposable, opaque-origin worker. */
const engineHandler = self.onmessage;
const send = self.postMessage.bind(self);
self.onmessage = async ({ data: { files, language, input, code } }) => {
  const base = "https://runtime.invalid/";
  // Serve the compiler's asset requests from memory. CSP also blocks network access.
  self.fetch = async (url) => {
    const name = new URL(url.url || url, base).pathname.slice(1);
    if (!Object.hasOwn(files, name)) throw new Error("Unavailable runtime asset: " + name);
    const type = name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream";
    return new Response(files[name], { headers: { "Content-Type": type } });
  };
  const finish = (output, failed = false) => {
    send({ output: output.slice(0, 32000) + (output.length > 32000 ? "\nOutput truncated" : ""), failed });
  };
  let printed = "";
  try {
    if (language === "java") {
      // Run the packaged TeaVM worker in this sandbox so it uses our in-memory assets.
      // Its init/run protocol is pinned to @live-codes/java-wasm 0.1.0.
      self.postMessage = (message) => {
        if (message.type === "init-error") {
          finish("Java could not start. Use a browser with WebAssembly GC support.\n" + message.error, true);
        } else if (message.type === "initialized") {
          send({ stage: "Compiling" });
          void engineHandler({ data: { cmd: "run", source: code, input, mainClass: "Main" } });
        } else if (message.type === "result") {
          const errors = message.stderr || message.error || "";
          const output = (message.stdout || "") + errors;
          finish(
            output || (message.ok ? "" : "Check that Main has a public static void main(String[] args) method."),
            !message.ok || !!errors,
          );
        }
      };
      await engineHandler({ data: { cmd: "init", baseUrl: base + "java/teavm/", persistFiles: false } });
      return;
    }
    if (language === "cpp") {
      const compiler = await self.clangWasm.createCompiler("cpp", { baseUrl: base, std: "gnu++17" });
      self.postMessage({ stage: "Compiling" });
      const result = await compiler.run(code, input);
      const errors = result.errors.join("\n");
      finish(
        errors || result.output || (result.exitCode ? "Exit code " + result.exitCode : ""),
        !!errors || !!result.exitCode,
      );
      return;
    }
    const runtime = await self.loadPyodide({ indexURL: base, jsglobals: {} });
    self.postMessage({ stage: "Running" });
    const decoder = new TextDecoder();
    const write = (bytes) => {
      if (printed.length > 32000) throw new Error("Output limit exceeded");
      printed += decoder.decode(bytes, { stream: true });
      return bytes.length;
    };
    runtime.setStdout({ write });
    runtime.setStderr({ write });
    runtime.globals.set("_source", code);
    runtime.globals.set("_input", input);
    runtime.runPython(`
import sys, io, traceback
sys.stdin = io.StringIO(_input)
try:
    exec(compile(_source, "main.py", "exec"), {"__name__": "__main__"})
    _error = ""
except BaseException as e:
    _error = "".join(traceback.format_exception(type(e), e, e.__traceback__.tb_next))
sys.stdout.flush()
sys.stderr.flush()
`);
    const error = runtime.globals.get("_error");
    finish(printed + error, !!error);
  } catch (error) {
    finish(printed + String(error), true);
  }
};
