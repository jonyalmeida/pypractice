import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, type DecorationSet } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";

const colors = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword], color: "#ff9ac6" }, { tag: [t.string, t.special(t.string)], color: "#ffdb70" }, { tag: [t.number, t.bool, t.null], color: "#8fc7ff" },
  { tag: t.comment, color: "#a797cf" }, { tag: [t.function(t.variableName), t.function(t.definition(t.variableName))], color: "#7fe5c0" }, { tag: [t.operator, t.punctuation, t.bracket], color: "#cfc2f2" },
]);
const look = EditorView.theme({
  "&": { backgroundColor: "transparent", color: "#fff", fontSize: "17px", height: "100%" }, "&.cm-focused": { outline: "none" }, ".cm-scroller": { fontFamily: '"JetBrains Mono Variable", Menlo, Consolas, monospace', fontVariantLigatures: "none", lineHeight: "1.65" }, ".cm-content": { padding: "20px 0", caretColor: "#ffc81f" }, ".cm-cursor": { borderLeft: "3px solid #ffc81f" },
  ".cm-gutters": { backgroundColor: "transparent", color: "#8f7fbd", border: "none", paddingLeft: "8px" }, ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#ffffff0d" }, "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#5d3fa8 !important" }, ".cm-matchingBracket": { backgroundColor: "#5d3fa8 !important", color: "#fff !important" },
  ".cm-tooltip": { backgroundColor: "#3a2170", border: "none", borderRadius: "8px" }, ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "#ff6a2b", color: "#241148" }, ".bad-line": { backgroundColor: "#d3123f66" },
}, { dark: true });
const markLine = StateEffect.define<number | null>();
const badLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    for (const e of tr.effects) if (e.is(markLine)) return e.value && e.value <= tr.state.doc.lines ? Decoration.set([Decoration.line({ class: "bad-line" }).range(tr.state.doc.line(e.value).from)]) : Decoration.none;
    return tr.docChanged ? Decoration.none : marks;
  },
  provide: (f) => EditorView.decorations.from(f),
});

export default function Editor({ code, errorLine, onChange, onRun }: { code: string; errorLine: number | null; onChange: (c: string) => void; onRun: () => void }) {
  const box = useRef<HTMLDivElement>(null), view = useRef<EditorView>(null), calls = useRef({ onChange, onRun });
  calls.current = { onChange, onRun };
  useEffect(() => {
    const v = new EditorView({ parent: box.current!, state: EditorState.create({ doc: code, extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { calls.current.onRun(); return true; } }])), basicSetup, keymap.of([indentWithTab]), python(), indentUnit.of("    "), look, syntaxHighlighting(colors), badLine, EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Your code. Press Escape, then Tab to leave the editor." }), EditorView.updateListener.of((u) => { if (u.docChanged) calls.current.onChange(u.state.doc.toString()); }),
    ] }) });
    view.current = v;
    return () => v.destroy();
  }, []);
  useEffect(() => { const v = view.current!; if (v.state.doc.toString() !== code) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } }); }, [code]);
  useEffect(() => { view.current!.dispatch({ effects: markLine.of(errorLine) }); }, [errorLine]);
  return <div ref={box} className="editor" />;
}
