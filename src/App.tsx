import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { PROBLEMS, type Problem } from "./problems";
import { useProgress } from "./progress";
import Snake from "./Snake";

const Practice = lazy(() => import("./Practice"));
const fromHash = () => PROBLEMS.find((p) => p.id === location.hash.slice(1)) ?? null;

export default function App() {
  const [problem, setProblem] = useState<Problem | null>(fromHash);
  const [progress, setProgress] = useProgress();
  const first = useRef(true);
  useEffect(() => { const go = () => { setProblem(fromHash()); scrollTo(0, 0); }; addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  useEffect(() => { document.title = problem ? `${problem.title} | PyPractice` : "PyPractice"; if (first.current) first.current = false; else document.querySelector("h1")?.focus(); }, [problem]);

  if (problem) return <Suspense fallback={<p className="wait" role="status">Opening the problem…</p>}><Practice key={problem.id} problem={problem} progress={progress} setProgress={setProgress} /></Suspense>;

  const next = PROBLEMS.find((p) => !progress.solved.includes(p.id)) ?? null, count = progress.solved.length;
  return (
    <div className="home">
      <header><a className="logo" href="#">PyPractice</a><span>{count} of {PROBLEMS.length} solved</span></header>
      <main>
        <div className="hero">
          <h1 tabIndex={-1}>{next ? "Learn Python one bite at a time" : "You solved all 20. Well fed!"}</h1>
          <div><p>{next ? "20 short problems that run right in your browser. Nothing to install, and no account. Every one you solve colors in a bit more of the snake." : "The snake is complete. Go back to any problem and try to solve it a different way."}</p>
            {next && <a className="button" href={`#${next.id}`}>{count ? "Continue with" : "Start with"} “{next.title}”</a>}</div>
        </div>
        <Snake solved={progress.solved} next={next?.id ?? null} />
      </main>
      <footer>
        <p>First built in 2020 by Andrew Travers, Ben Pu, Jony Almeida and Juliet Shafto. Rebuilt in 2026 by <a href="https://jonyalmeida.github.io">Jony Almeida</a>. <a href="https://github.com/jonyalmeida/pypractice">Source code</a></p>
        <p>Your progress is saved in this browser only.</p>
      </footer>
    </div>
  );
}
