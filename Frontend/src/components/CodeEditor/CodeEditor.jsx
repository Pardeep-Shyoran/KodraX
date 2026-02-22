import { useEffect, useState } from "react";
import Styles from "./CodeEditor.module.css";
import Editor from "@monaco-editor/react";


const CodeEditor = ({ language, value, onEditorMount, onCodeChange }) => {
  const [editorValue, setEditorValue] = useState(value);

  useEffect(() => {
    setEditorValue(value);
  }, [value]);

  const onMount = (editor) => {
    onEditorMount?.(editor);
    editor.focus();
  };

  return (
    <>
    <div className={Styles.codeEditor}>
      <Editor
        height="100%"
        language={language}
        theme="vs-dark"
        onMount={onMount}
        value={editorValue}
        onChange={(nextValue) => {
          const updatedCode = nextValue ?? "";
          setEditorValue(updatedCode);
          onCodeChange?.(updatedCode);
        }}
        options={{
          minimap: { enabled: false },
          fontSize: 15,
          lineHeight: 24,
          wordWrap: "on",
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
        }}
      />
    </div>
    {/* <Output /> */}
    </>
  )
}

export default CodeEditor