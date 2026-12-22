import { useEffect, useState } from "react";
import { PROBLEMS } from "./problems";

export interface Progress { solved: string[]; code: Record<string, string> }
const KEY = "pypractice";
const known = new Set(PROBLEMS.map((p) => p.id));

function read(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const code = Object.fromEntries(Object.entries(saved.code ?? {}).filter(([id, text]) => known.has(id) && typeof text === "string")) as Record<string, string>;
    return { solved: Array.isArray(saved.solved) ? saved.solved.filter((id: unknown) => known.has(id as string)) : [], code };
  } catch { return { solved: [], code: {} }; }
}

/** Solved problems and code, kept in this browser. */
export function useProgress() {
  const [progress, setProgress] = useState(read);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* private browsing */ } }, [progress]);
  return [progress, setProgress] as const;
}
