const scripts = { python: ["pyodide.js", "pyodide.asm.js"], java: ["java/worker-java.js"], cpp: ["clang.js"] };
const assets = {
  python: ["pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"],
  java: [
    "java/teavm/compiler.wasm",
    "java/teavm/compiler.wasm-deobfuscator.wasm",
    "java/teavm/compile-classlib-teavm.bin",
    "java/teavm/runtime-classlib-teavm.bin",
  ],
  cpp: [
    "runtime-manifest.v1.json",
    "bin/clang.wasm.gz",
    "bin/lld.wasm.gz",
    "bin/memfs.wasm.gz",
    "bin/sysroot.tar.gz",
  ],
};
export type Language = keyof typeof assets;
export type Result = { output: string; failed: boolean };

// This iframe has no same-origin permission. Only the private port carries results.
// Student input is passed as data, never interpolated into the frame or its scripts.
const frameSource = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
addEventListener('message', ({data, ports}) => {
  const port=ports[0];
  const worker=new Worker(URL.createObjectURL(data.script));
  worker.onmessage=event=>port.postMessage(event.data);
  worker.onerror=event=>port.postMessage({failed:true,output:event.message || 'Worker could not start.'});
  worker.postMessage(data.job,Object.values(data.job.files));
}, {once:true});
</script>`;

export function execute(
  language: Language,
  code: string,
  input: string,
  stage: (message: string) => void,
  done: (result: Result) => void,
) {
  const controller = new AbortController();
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.sandbox.add("allow-scripts");
  const channel = new MessageChannel();
  let timer = window.setTimeout(() => fail("Download timed out. Check your connection and try again."), 90000);
  function stop() {
    controller.abort();
    clearTimeout(timer);
    channel.port1.close();
    frame.remove();
  }
  function finish(result: Result) {
    if (controller.signal.aborted) return;
    stop();
    done(result);
  }
  function fail(output: string) {
    finish({ failed: true, output });
  }
  async function load(path: string) {
    const response = await fetch(path, {
      signal: controller.signal,
      cache: path.startsWith("/runtimes/") ? "force-cache" : "default",
    });
    if (!response.ok) throw new Error("Could not load " + path);
    return response.arrayBuffer();
  }
  async function start() {
    const names = [...scripts[language], ...assets[language]];
    const [runner, ...buffers] = await Promise.all([
      load("/practice-worker.js"),
      ...names.map((name) => load("/runtimes/" + name)),
    ]);
    if (controller.signal.aborted) return;
    const libs = buffers.splice(0, scripts[language].length);
    const script = new Blob([...libs.flatMap((lib) => [lib, "\n;\n"]), runner], { type: "text/javascript" });
    const files = Object.fromEntries(assets[language].map((name, i) => [name, buffers[i]]));
    frame.onload = () =>
      frame.contentWindow?.postMessage({ script, job: { language, code, input, files } }, "*", [
        channel.port2,
        ...buffers,
      ]);
    frame.srcdoc = frameSource;
    document.body.append(frame);
    stage("Starting");
  }
  channel.port1.onmessage = ({ data }) => {
    if (data?.stage === "Compiling" || data?.stage === "Running") {
      clearTimeout(timer);
      timer = window.setTimeout(
        () => fail("Time limit reached. Check your loops and try again."),
        data.stage === "Compiling" ? 30000 : 6000,
      );
      stage(data.stage);
    } else if (typeof data?.output === "string") {
      finish({ output: data.output.slice(0, 32100), failed: !!data.failed });
    }
  };
  start().catch((error) => fail(String(error)));
  return stop;
}
