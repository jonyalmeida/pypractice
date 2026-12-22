# PyPractice

20 short Python problems that run in the browser. Nothing to install, and no account.

**[Try it live](https://jonyalmeida.github.io/pypractice/)**

![PyPractice's home page: a snake whose body holds 20 numbered problems, with the solved ones in full color](docs/pypractice.png)

The course is one long snake. Each problem you solve colors in another stretch of it.

## How it works

- **Python runs on your own device.** [Pyodide](https://pyodide.org) is Python compiled to WebAssembly. It runs in a Web Worker, so the page never freezes.
- **Endless loops are stopped.** After 5 seconds the worker is shut down and a fresh Python starts.
- **Answers are compared as real values.** Dictionary order doesn't matter, and `True` doesn't pass for `1`.
- **Errors point at your code.** The message gives the line number, and the editor highlights that line.
- **Progress stays in your browser.** There's no server and no tracking.

| File | What it does |
| --- | --- |
| `src/problems.json` | The problems, with tests, hints and solutions |
| `src/runner.py` | Runs your code against the tests |
| `src/worker.ts`, `src/python.ts` | Load Python, and stop code that runs too long |
| `src/Snake.tsx` | Draws the snake from the list of problems |

## Run it

```bash
npm install
npm run dev
```

The first run downloads Python from the jsDelivr CDN, so you need to be online.

To run the tests:

```bash
pip install pytest
pytest
```

They check that every solution passes, that no starter code does, and that errors, printing and endless recursion are reported properly.

## History

Andrew Travers, Ben Pu, Jony Almeida and Juliet Shafto built the first version together in 2020, with React, Redux, Flask and PostgreSQL. You can still see [the original code](../../tree/cc8c560).

Jony rebuilt it in December 2026, directing AI coding agents. The idea is the team's: practice problems with Python running in the page, and progress worth coming back for. The problems, design and code are new. Accounts, the Flask server and the database are gone, because the app no longer needs them.
