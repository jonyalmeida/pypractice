import runner from "./runner.py?raw";

/** Python itself, compiled for the browser. It runs in this worker so that a stuck program can't freeze the page. */
const SOURCE = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
interface Python { runPython(code: string): unknown; globals: { get(name: string): (code: string, tests: string) => string } }

const ready = (async () => {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${SOURCE}pyodide.mjs`)) as { loadPyodide(options: { indexURL: string }): Promise<Python> };
  const python = await loadPyodide({ indexURL: SOURCE });
  python.runPython(runner);
  return python.globals.get("run_json");
})();
ready.then(() => postMessage({ type: "ready" }), () => postMessage({ type: "failed" }));

onmessage = async ({ data }: MessageEvent<{ code: string; tests: string }>) => {
  const run = await ready;
  postMessage({ type: "started" });
  postMessage({ type: "done", report: JSON.parse(run(data.code, data.tests)) });
};
