import CodeMirror from "@uiw/react-codemirror";
import { StreamLanguage } from "@codemirror/language";
import { stex } from "@codemirror/legacy-modes/mode/stex";
import { oneDark } from "@codemirror/theme-one-dark";

export default function LatexEditor({ value, onChange }) {
  return (
    <CodeMirror
      value={value}
      extensions={[StreamLanguage.define(stex)]}
      theme={oneDark}
      onChange={onChange}
      height="100%"
      style={{ fontSize: "12px", fontFamily: "JetBrains Mono, monospace", height: "100%" }}
    />
  );
}