import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import Editor from "./Editor";
import { COLORS, LEVELS, PROBLEMS, type Problem } from "./problems";
import type { Progress } from "./progress";
import { Python, type Report, type Status } from "./python";

/** Turns `code` in a prompt into code. */
const Prose = ({ text }: { text: string }) => <>{text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;

export default function Practice({ problem, progress, setProgress }: { problem: Problem; progress: Progress; setProgress: Dispatch<SetStateAction<Progress>> }) {
  const index = PROBLEMS.indexOf(problem), color = COLORS[problem.topic], solved = progress.solved.includes(problem.id);
  const code = progress.code[problem.id] ?? problem.starter;
  const [status, setStatus] = useState<Status>("loading");
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [tries, setTries] = useState(0);
  const [help, setHelp] = useState<"none" | "hint" | "answer">("none");
  const python = useRef<Python>(null);
  useEffect(() => { const p = new Python(setStatus); python.current = p; return () => p.stop(); }, []);

  const setCode = useCallback((text: string) => setProgress((p) => ({ ...p, code: { ...p.code, [problem.id]: text } })), [problem.id, setProgress]);
  const run = async () => {
    if (running || status === "failed") return;
    setRunning(true); setReport(null);
    const r = await python.current!.run(code, problem.tests);
    setReport(r); setRunning(false); setTries((n) => n + 1);
    if (r.results.length && r.results.every((t) => t.passed)) setProgress((p) => (p.solved.includes(problem.id) ? p : { ...p, solved: [...p.solved, problem.id] }));
  };
  const passed = report?.results.filter((r) => r.passed).length ?? 0, won = Boolean(report?.results.length) && passed === report!.results.length;
  const errorLine = report?.error?.line ?? report?.results.find((r) => r.error)?.error?.line ?? null;
  const next = PROBLEMS[index + 1] ?? null;

  return (
    <div className="practice" style={{ "--full": color.full, "--pale": color.pale } as React.CSSProperties}>
      <section className="brief">
        <nav aria-label="Problems"><a className="logo" href="#">PyPractice</a>
          <ol className="beads">{PROBLEMS.map((p, i) => <li key={p.id}><a href={`#${p.id}`} aria-label={`${i + 1}. ${p.title}${progress.solved.includes(p.id) ? ", solved" : ""}`} aria-current={p === problem || undefined} title={p.title} style={{ background: progress.solved.includes(p.id) ? COLORS[p.topic].full : "#fff" }} /></li>)}</ol>
        </nav>
        <div className="text">
          <p className="kind">{problem.topic}, {LEVELS[problem.level]!.toLowerCase()}{solved && <span>Solved</span>}</p>
          <h1 tabIndex={-1}>{problem.title}</h1>
          <p className="prompt"><Prose text={problem.prompt} /></p>
          <h2>Examples</h2>
          <ul className="examples">{problem.tests.slice(0, 3).map((t) => <li key={t.call}><code>{t.call}</code><code>{t.expected}</code></li>)}</ul>
          <div className="help">
            {help === "none" && <button className="ghost" onClick={() => setHelp("hint")}>Give me a hint</button>}
            {help !== "none" && <p className="hint"><strong>Hint: </strong><Prose text={problem.hint} /></p>}
            {help === "hint" && (tries > 1 || solved) && <button className="ghost" onClick={() => setHelp("answer")}>Show one solution</button>}
            {help === "answer" && <pre>{problem.solution}</pre>}
          </div>
        </div>
      </section>
      <section className="work" aria-label="Your code">
        <Editor code={code} errorLine={errorLine} onChange={(c) => { setCode(c); if (report) setReport(null); }} onRun={run} />
        <div className="controls">
          <button className="run" onClick={run} disabled={running || status === "failed"}>{running ? (status === "loading" ? "Loading Python…" : "Running…") : "Run my code"}</button>
          <button className="ghost" onClick={() => { setCode(problem.starter); setReport(null); }} disabled={code === problem.starter}>Start over</button>
          <span role="status">{status === "loading" ? "Loading Python. This takes a few seconds the first time." : status === "ready" ? "Ctrl or ⌘ + Enter also runs it" : ""}</span>
          {status === "failed" && <button className="ghost" onClick={() => python.current!.restart()}>Python didn’t load. Try again</button>}
        </div>
        <div className={won ? "results won" : "results"} aria-live="polite">
          {report?.error && <div className="error"><h2>{report.error.line ? `Problem on line ${report.error.line}` : "Your code didn’t finish"}</h2><p>{report.error.message}</p></div>}
          {report && report.results.length > 0 && <>
            <div className="verdict"><h2>{won ? "That’s it! All tests pass." : `${passed} of ${report.results.length} tests pass`}</h2>{won && (next ? <a className="button" href={`#${next.id}`}>Next: {next.title}</a> : <a className="button" href="#">See your snake</a>)}</div>
            <ul>{report.results.map((r) => <li key={r.call} className={r.passed ? "pass" : "miss"}><b aria-label={r.passed ? "Passed" : "Failed"}>{r.passed ? "✓" : "✕"}</b><div><code>{r.call}</code>{r.error ? <p>{r.error.message}{r.error.line ? ` (line ${r.error.line})` : ""}</p> : r.passed ? <p>returned <code>{r.got}</code></p> : <p>returned <code>{r.got}</code>, but it should be <code>{r.expected}</code></p>}</div></li>)}</ul></>}
          {report?.output && <div className="output"><h3>What your code printed</h3><pre>{report.output}{report.cut ? "\n…and more" : ""}</pre></div>}
          {!report && !running && <p className="empty">Run your code to see how it does against {problem.tests.length} tests.</p>}
        </div>
      </section>
    </div>
  );
}
