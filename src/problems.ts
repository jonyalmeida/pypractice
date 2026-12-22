import raw from "./problems.json";

export interface Test { call: string; expected: string }
export interface Problem { id: string; title: string; topic: Topic; level: 1 | 2 | 3; prompt: string; starter: string; tests: Test[]; hint: string; solution: string }
export type Topic = "Basics" | "Strings" | "Lists" | "Dictionaries" | "Recursion";
export const PROBLEMS = raw as Problem[];
export const TOPICS: Topic[] = ["Basics", "Strings", "Lists", "Dictionaries", "Recursion"];
/** Each topic is one band on the snake. `full` is its solved color and `pale` its unsolved one. */
export const COLORS: Record<Topic, { full: string; pale: string }> = {
  Basics: { full: "#ff6a2b", pale: "#ffd3bd" }, Strings: { full: "#ffc81f", pale: "#fff0bd" }, Lists: { full: "#2fbf8f", pale: "#c4efdf" }, Dictionaries: { full: "#2f8cf0", pale: "#c6e0ff" }, Recursion: { full: "#f0529c", pale: "#ffd0e5" },
};
export const LEVELS = ["", "Easy", "Medium", "Hard"];
