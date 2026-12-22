import type { Test } from "./problems";
import PythonWorker from "./worker?worker";

export interface Failure { message: string; line: number | null }
export interface Result extends Test { got: string | null; error: Failure | null; passed: boolean }
export interface Report { results: Result[]; error: Failure | null; output: string; cut: boolean }
export type Status = "loading" | "ready" | "failed";

const LIMIT = 5000;

/** One Python worker at a time. Code that runs for more than 5 seconds is stopped and Python restarts. */
export class Python {
  private worker!: Worker;
  private finish: ((r: Report) => void) | null = null;
  private timer = 0;
  constructor(private onStatus: (s: Status) => void) { this.start(); }

  private start() {
    this.onStatus("loading");
    this.worker = new PythonWorker();
    this.worker.onerror = () => this.fail();
    this.worker.onmessage = ({ data }) => {
      if (data.type === "ready") this.onStatus("ready");
      if (data.type === "failed") this.fail();
      if (data.type === "started") this.timer = window.setTimeout(() => {
        this.stop(); this.start();
        this.end({ message: "Stopped after 5 seconds. Is there a loop that never ends?", line: null });
      }, LIMIT);
      if (data.type === "done") { clearTimeout(this.timer); this.finish?.(data.report); this.finish = null; }
    };
  }
  private end(error: Failure) { this.finish?.({ results: [], error, output: "", cut: false }); this.finish = null; }
  private fail() { clearTimeout(this.timer); this.onStatus("failed"); this.end({ message: "Python didn’t load. Check your connection, then try again.", line: null }); }

  run(code: string, tests: Test[]) { return new Promise<Report>((resolve) => { this.finish = resolve; this.worker.postMessage({ code, tests: JSON.stringify(tests) }); }); }
  restart() { this.stop(); this.start(); }
  stop() { clearTimeout(this.timer); this.worker.terminate(); }
}
