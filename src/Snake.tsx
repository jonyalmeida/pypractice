import { useEffect, useRef, useState } from "react";
import { COLORS, LEVELS, PROBLEMS, TOPICS } from "./problems";

const PER_ROW = 4;

/** The whole course as one snake. Every problem is a stretch of its body, and solving it brings that stretch to life. */
export default function Snake({ solved, next }: { solved: string[]; next: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1100);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width)); ro.observe(box.current!); return () => ro.disconnect(); }, []);

  const small = width < 760, fat = small ? 54 : 84, row = small ? 104 : 178, bend = row / 2;
  const left = bend + fat / 2, right = width - bend - fat / 2, top = fat / 2 + 8, straight = right - left, arc = Math.PI * bend;
  const rows = TOPICS.length, y = (r: number) => top + r * row, height = y(rows - 1) + fat / 2 + (small ? 26 : 66);
  // The body runs right, turns, runs left, turns, and so on.
  let body = `M${left} ${y(0)}`;
  for (let r = 0; r < rows; r++) body += `H${r % 2 ? left : right}` + (r < rows - 1 ? `A${bend} ${bend} 0 0 ${r % 2 ? 0 : 1} ${r % 2 ? left : right} ${y(r + 1)}` : "");
  const total = rows * straight + (rows - 1) * arc, stops = small ? [0.09, 0.36, 0.63, 0.9] : [0.29, 0.51, 0.73, 0.95];
  const along = PROBLEMS.map((_, i) => { const r = Math.floor(i / PER_ROW), s = stops[i % PER_ROW]!; return r * (straight + arc) + s * straight; });
  const nodes = PROBLEMS.map((p, i) => { const r = Math.floor(i / PER_ROW), s = stops[i % PER_ROW]!; return { p, x: r % 2 ? right - s * straight : left + s * straight, y: y(r) }; });
  // Each stretch goes from halfway to the previous problem to halfway to the next one.
  const edges = PROBLEMS.map((_, i) => { const first = i % PER_ROW === 0, last = i % PER_ROW === PER_ROW - 1, r = Math.floor(i / PER_ROW), start = r * (straight + arc); return [first ? (r ? start - arc / 2 : 0) : (along[i - 1]! + along[i]!) / 2, last ? (r < rows - 1 ? start + straight + arc / 2 : total) : (along[i]! + along[i + 1]!) / 2] as const; });
  const slice = ([a, b]: readonly [number, number]) => ({ strokeDasharray: `0 ${a} ${b - a + 0.6} ${total}` });
  const tail = `M${left - bend - fat / 2 + 6} ${y(0) + 4}Q${left - bend * 0.5} ${y(0) - fat / 2} ${left + 2} ${y(0) - fat / 2}V${y(0) + fat / 2}Q${left - bend * 0.5} ${y(0) + fat / 2} ${left - bend - fat / 2 + 6} ${y(0) + 4}Z`;
  const done = new Set(solved), endX = rows % 2 ? right : left, endY = y(rows - 1), face = rows % 2 ? 1 : -1, all = done.size === PROBLEMS.length;
  const headFill = done.has(PROBLEMS.at(-1)!.id) ? COLORS.Recursion.full : COLORS.Recursion.pale;

  return (
    <div className="snake" ref={box}>
      <svg width={width} height={height} role="group" aria-label="All problems">
        <defs><pattern id="scales" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="13" height="13" fill="#fff" /></pattern></defs>
        <path d={tail} fill={done.has(PROBLEMS[0]!.id) ? COLORS.Basics.full : COLORS.Basics.pale} />
        {done.has(PROBLEMS[0]!.id) && <path d={tail} fill="url(#scales)" fillOpacity=".2" />}
        <g fill="none" strokeWidth={fat} aria-hidden="true">
          {PROBLEMS.map((p, i) => <path key={p.id} className="band" d={body} stroke={done.has(p.id) ? COLORS[p.topic].full : COLORS[p.topic].pale} style={slice(edges[i]!)} />)}
          {PROBLEMS.map((p, i) => done.has(p.id) && <path key={p.id} d={body} stroke="url(#scales)" strokeOpacity=".2" style={slice(edges[i]!)} />)}
        </g>
        <g transform={`translate(${endX} ${endY}) scale(${(fat / 84) * face} ${fat / 84})`} aria-hidden="true">
          <path className="tongue" d="M74 10h34m0 0 13-9m-13 9 13 9" stroke="#d3123f" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-2-42C30-62 84-46 88-4 90 34 40 56-2 42Z" fill={headFill} />
          <circle cx="38" cy="-20" r="15" fill="#fff" /><circle cx="43" cy="-19" r="8" fill="#241148" /><circle cx="46" cy="-22" r="2.6" fill="#fff" />
          <path d={all ? "M46 22Q66 26 80 6" : "M54 20Q68 20 80 10"} stroke="#241148" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="78" cy="-8" r="2.6" fill="#241148" />
        </g>
        {!small && TOPICS.map((t, r) => { const live = PROBLEMS.slice(r * PER_ROW, r * PER_ROW + 1).some((p) => done.has(p.id)); return <text key={t} className="topic" x={r % 2 ? right + 4 : left - 4} y={y(r) + 8} textAnchor={r % 2 ? "end" : "start"} fill={live && (t === "Dictionaries" || t === "Recursion") ? "#fff" : "#241148"}>{t}</text>; })}
        {nodes.map(({ p, x, y }, i) => { const ok = done.has(p.id), here = p.id === next; return (
          <a key={p.id} href={`#${p.id}`} className={here ? "node here" : "node"} aria-label={`${i + 1}. ${p.title}, ${p.topic}, ${LEVELS[p.level]}${ok ? ", solved" : ""}`}>
            <circle className="hit" cx={x} cy={y} r={Math.max(24, fat / 2)} fill="transparent" />
            {here && <circle className="pulse" cx={x} cy={y} r={small ? 24 : 34} fill="none" stroke="#241148" strokeWidth="4" />}
            <circle className="disc" cx={x} cy={y} r={small ? 17 : 25} fill={ok || here ? "#241148" : "#fff"} />
            {ok ? <path d={`M${x - (small ? 7 : 10)} ${y}l${small ? 5 : 7} ${small ? 6 : 8} ${small ? 9 : 13}-${small ? 11 : 16}`} stroke="#fff" strokeWidth={small ? 4 : 5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <text className="number" x={x} y={y + (small ? 5 : 7)} textAnchor="middle" fill={here ? "#fff" : "#241148"}>{i + 1}</text>}
            {!small && <><text className="title" x={x} y={y + fat / 2 + 27} textAnchor="middle">{p.title}</text><text className="level" x={x} y={y + fat / 2 + 49} textAnchor="middle">{here && !ok ? (done.size ? "Up next" : "Start here") : LEVELS[p.level]}</text></>}
          </a>); })}
      </svg>
      {small && <ul className="titles">{TOPICS.map((t) => <li key={t}><h2 style={{ background: COLORS[t].full, color: t === "Dictionaries" || t === "Recursion" ? "#241148" : undefined }}>{t}</h2>{PROBLEMS.map((p, i) => p.topic === t && <a key={p.id} href={`#${p.id}`}><b>{done.has(p.id) ? "✓" : i + 1}</b><span>{p.title}</span><small>{LEVELS[p.level]}</small></a>)}</li>)}</ul>}
    </div>
  );
}
