import Styles from "./EditorPage.module.css";
import Editor from "../../components/Editor/Editor";
import Client from "../../components/Client/Client";
import { useRef, useState } from "react";
import Output from "../../components/Output/Output";
import { CODE_SNIPPETS } from "../../Constants/Snippets.constant";
import { executeCode } from "../../api/codeConfig";

const EditorPage = () => {
  const editorRef = useRef(null);
  const [clients] = useState([
    { socketId: "1", username: "Pardeep Shyoran", role: "Owner" },
    { socketId: "2", username: "Alice doe", role: "Editor" },
    { socketId: "3", username: "Bob", role: "Viewer" },
  ]);
  const [language, setLanguage] = useState("javascript");
  const [value, setValue] = useState(CODE_SNIPPETS.javascript);
  const [runState, setRunState] = useState({
    status: "ready",
    lines: [],
  });

  const handleSelectLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    setValue(CODE_SNIPPETS[nextLanguage] || "");
    setRunState({
      status: "ready",
      lines: [],
    });
  };

  const runCode = async () => {
    const sourceCode = editorRef.current?.getValue() ?? value;
    const executionPayload = {
      language,
      sourceCode,
    };

    if (!executionPayload.sourceCode.trim()) {
      setRunState({
        status: "error",
        lines: ["No code to run."],
      });
      return;
    }

    try {
      const response = await executeCode(executionPayload.language, executionPayload.sourceCode);
      console.log("Execution response:", response);
      setRunState({
        status: "success",
        lines: response.output.split("\n"),
      });
    } catch (error) {
      setRunState({
        status: "error",
        lines: ["Error executing code: " + error.message],
      });
    }

    setRunState({
      status: "ready",
      lines: [
        `Run wiring is ready for ${executionPayload.language}.`,
        "Connect this payload to your backend executor to get runtime output.",
      ],
    });
  };


  return (
    <>
      <div className={Styles.editorPage}>
        <aside className={Styles.aside}>
          <div className={Styles.asideTop}>
            <div className={Styles.asideHeader}>
              <img
                className={Styles.logo}
                src="/app-icon6.png"
                alt="KodraX Logo"
              />
              <div>
                <p className={Styles.brand}>KodraX</p>
                <p className={Styles.roomMeta}>Room: gjghhjhg</p>
              </div>
            </div>
            <div className={Styles.connectionBadge}>
              <span className={Styles.statusDot} /> Connected
            </div>
            <Client clients={clients} />
          </div>

          <div className={Styles.asideActions}>
            <button className={Styles.primaryBtn} type="button">
              Copy Room Id
            </button>
            <button className={Styles.ghostBtn} type="button">
              Invite People
            </button>
            <button className={Styles.dangerBtn} type="button">
              Leave Room
            </button>
          </div>
        </aside>
        <div className={Styles.mainContent}>
          <Editor
            language={language}
            value={value}
            onSelectLanguage={handleSelectLanguage}
            onRun={runCode}
            onEditorMount={(editor) => {
              editorRef.current = editor;
            }}
            onCodeChange={setValue}
          />
          <Output status={runState.status} lines={runState.lines} language={language} />
        </div>
      </div>
    </>
  );
};

export default EditorPage;
